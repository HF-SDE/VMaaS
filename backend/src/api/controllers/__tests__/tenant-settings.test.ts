import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSettings, updateSettings, publishForTenant, watchSent, broadcast } = vi.hoisted(() => ({
  getSettings: vi.fn(),
  updateSettings: vi.fn(),
  publishForTenant: vi.fn(),
  watchSent: vi.fn(),
  broadcast: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ prisma: { marker: "prisma" } }));
vi.mock("@/lib/ws/server", () => ({ broadcast }));
vi.mock("@/api/services/configuration-sync.service", () => ({ watchSentPriceCommands: watchSent }));
vi.mock("@/api/services/configuration.service", () => ({ publishSlotStateForTenantService: publishForTenant }));
vi.mock("@/api/services/tenant-settings.service", () => ({
  getTenantSettingsService: getSettings,
  updateTenantSettingsService: updateSettings,
}));

import {
  getTenantSettingsController,
  updateTenantSettingsController,
} from "@/api/controllers/tenant-settings.controller";
import { prisma } from "@/lib/prisma";

const TENANT = "11111111-1111-4111-8111-111111111111";
const USER = "44444444-4444-4444-8444-444444444444";

function request(body: unknown = undefined): Request {
  return { tenantId: TENANT, session: { user: { id: USER } }, body, query: {}, params: {} } as unknown as Request;
}

function response() {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status: vi.fn((code: number) => {
      res.statusCode = code;
      return res;
    }),
    json: vi.fn((body: unknown) => {
      res.body = body;
      return res;
    }),
    end: vi.fn(() => res),
  };
  return res;
}

const outcomes = [
  { machineId: "m-a", machineName: "Lobby", status: "sent", commandId: "cfg-1" },
  { machineId: "m-b", machineName: "Canteen", status: "offline", commandId: "cfg-2" },
];

beforeEach(() => {
  for (const fn of [getSettings, updateSettings, publishForTenant, watchSent, broadcast]) fn.mockReset();
  publishForTenant.mockResolvedValue(outcomes);
});

describe("getTenantSettingsController", () => {
  it("answers 200 with the settings of the tenant requireTenant resolved", async () => {
    getSettings.mockResolvedValue([null, { queueFullPolicy: "keep_selling" }]);
    const res = response();

    await getTenantSettingsController(request(), res as unknown as Response);

    expect(getSettings).toHaveBeenCalledWith(TENANT);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ queueFullPolicy: "keep_selling" });
  });

  it("answers 404 for TENANT_NOT_FOUND and 500 for UNKNOWN_ERROR", async () => {
    getSettings.mockResolvedValueOnce([{ reason: "TENANT_NOT_FOUND", message: "x" }, null]);
    const missing = response();
    await getTenantSettingsController(request(), missing as unknown as Response);
    expect(missing.statusCode).toBe(404);

    getSettings.mockResolvedValueOnce([{ reason: "UNKNOWN_ERROR", message: "x" }, null]);
    const broken = response();
    await getTenantSettingsController(request(), broken as unknown as Response);
    expect(broken.statusCode).toBe(500);
  });
});

describe("updateTenantSettingsController", () => {
  it("republishes the tenant's machines as the signed-in user and answers their outcomes", async () => {
    updateSettings.mockResolvedValue([null, { settings: { queueFullPolicy: "stop_selling" }, republish: true }]);
    const res = response();

    await updateTenantSettingsController(request({ queueFullPolicy: "stop_selling" }), res as unknown as Response);

    expect(updateSettings).toHaveBeenCalledWith(TENANT, { queueFullPolicy: "stop_selling" });
    expect(publishForTenant).toHaveBeenCalledWith(TENANT, USER);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ queueFullPolicy: "stop_selling", publish: outcomes });
  });

  // An online machine that does not answer within the window becomes an alert,
  // as after a price edit.
  it("watches the commands it sent", async () => {
    updateSettings.mockResolvedValue([null, { settings: { queueFullPolicy: "stop_selling" }, republish: true }]);

    await updateTenantSettingsController(
      request({ queueFullPolicy: "stop_selling" }),
      response() as unknown as Response,
    );

    expect(watchSent).toHaveBeenCalledWith(prisma, broadcast, TENANT, outcomes);
  });

  it("republishes nothing and answers publish: [] when the policy did not change", async () => {
    updateSettings.mockResolvedValue([null, { settings: { queueFullPolicy: "keep_selling" }, republish: false }]);
    const res = response();

    await updateTenantSettingsController(request({ queueFullPolicy: "keep_selling" }), res as unknown as Response);

    expect(publishForTenant).not.toHaveBeenCalled();
    expect(res.body).toEqual({ queueFullPolicy: "keep_selling", publish: [] });
  });

  it("answers 404 for TENANT_NOT_FOUND and 500 for UNKNOWN_ERROR, publishing nothing", async () => {
    updateSettings.mockResolvedValueOnce([{ reason: "TENANT_NOT_FOUND", message: "x" }, null]);
    const missing = response();
    await updateTenantSettingsController(request({ queueFullPolicy: "stop_selling" }), missing as unknown as Response);
    expect(missing.statusCode).toBe(404);

    updateSettings.mockResolvedValueOnce([{ reason: "UNKNOWN_ERROR", message: "x" }, null]);
    const broken = response();
    await updateTenantSettingsController(request({ queueFullPolicy: "stop_selling" }), broken as unknown as Response);
    expect(broken.statusCode).toBe(500);

    expect(publishForTenant).not.toHaveBeenCalled();
    expect(watchSent).not.toHaveBeenCalled();
  });

  // validate() has already rejected a bad body; a throw here means the route
  // and the controller disagree about the schema, which is a bug.
  it("throws rather than saving a body the schema rejects", async () => {
    await expect(
      updateTenantSettingsController(request({ queueFullPolicy: null }), response() as unknown as Response),
    ).rejects.toThrow();
    expect(updateSettings).not.toHaveBeenCalled();
  });
});
