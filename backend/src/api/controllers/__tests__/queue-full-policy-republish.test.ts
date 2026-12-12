import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateSite, updateMachine, publishForSite, publishSlotState, watchSent, broadcast } = vi.hoisted(() => ({
  updateSite: vi.fn(),
  updateMachine: vi.fn(),
  publishForSite: vi.fn(),
  publishSlotState: vi.fn(),
  watchSent: vi.fn(),
  broadcast: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({ prisma: { marker: "prisma" } }));
vi.mock("@/lib/ws/server", () => ({ broadcast }));
vi.mock("@/api/services/configuration-sync.service", () => ({ watchSentPriceCommands: watchSent }));
vi.mock("@/api/services/configuration.service", () => ({
  publishSlotStateForSiteService: publishForSite,
  publishSlotStateService: publishSlotState,
}));
vi.mock("@/api/services/sites.service", () => ({ updateSiteService: updateSite }));
vi.mock("@/api/services/machines.service", () => ({ updateMachineService: updateMachine }));

import { updateMachineController } from "@/api/controllers/machines.controller";
import { updateSiteController } from "@/api/controllers/sites.controller";
import { prisma } from "@/lib/prisma";

const TENANT = "11111111-1111-4111-8111-111111111111";
const SITE = "22222222-2222-4222-8222-222222222222";
const MACHINE = "33333333-3333-4333-8333-333333333333";
const USER = "44444444-4444-4444-8444-444444444444";

function request(id: string, body: unknown): Request {
  return { tenantId: TENANT, session: { user: { id: USER } }, params: { id }, body, query: {} } as unknown as Request;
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

const sent = { machineId: MACHINE, machineName: "VM-001", status: "sent", commandId: "cfg-1" };
const site = { id: SITE, name: "Canteen", queueFullPolicy: "stop_selling", inheritedQueueFullPolicy: "keep_selling" };
const machine = { id: MACHINE, name: "VM-001", queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling" };

beforeEach(() => {
  for (const fn of [updateSite, updateMachine, publishForSite, publishSlotState, watchSent, broadcast]) fn.mockReset();
  publishForSite.mockResolvedValue([sent]);
  publishSlotState.mockResolvedValue([null, sent]);
});

describe("updateSiteController", () => {
  it("republishes the site's machines when its policy changed, and answers the outcomes", async () => {
    updateSite.mockResolvedValue([null, { site, republish: true }]);
    const res = response();

    await updateSiteController(request(SITE, { queueFullPolicy: "stop_selling" }), res as unknown as Response);

    expect(updateSite).toHaveBeenCalledWith(TENANT, SITE, { queueFullPolicy: "stop_selling" });
    expect(publishForSite).toHaveBeenCalledWith(TENANT, SITE, USER);
    expect(watchSent).toHaveBeenCalledWith(prisma, broadcast, TENANT, [sent]);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ...site, publish: [sent] });
  });

  it("answers publish: [] and republishes nothing for any other edit", async () => {
    updateSite.mockResolvedValue([null, { site, republish: false }]);
    const res = response();

    await updateSiteController(request(SITE, { name: "Canteen" }), res as unknown as Response);

    expect(publishForSite).not.toHaveBeenCalled();
    expect(res.body).toEqual({ ...site, publish: [] });
  });

  it("answers 404 for a site that is not there, republishing nothing", async () => {
    updateSite.mockResolvedValue([{ reason: "SITE_NOT_FOUND", message: "x" }, null]);
    const res = response();

    await updateSiteController(request(SITE, { queueFullPolicy: null }), res as unknown as Response);

    expect(res.statusCode).toBe(404);
    expect(publishForSite).not.toHaveBeenCalled();
  });
});

describe("updateMachineController", () => {
  it("republishes the machine when its policy or site changed, and answers the outcome", async () => {
    updateMachine.mockResolvedValue([null, { machine, republish: true }]);
    const res = response();

    await updateMachineController(request(MACHINE, { queueFullPolicy: null }), res as unknown as Response);

    expect(updateMachine).toHaveBeenCalledWith(TENANT, MACHINE, { queueFullPolicy: null });
    expect(publishSlotState).toHaveBeenCalledWith(MACHINE, USER);
    expect(watchSent).toHaveBeenCalledWith(prisma, broadcast, TENANT, [sent]);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ...machine, publish: [sent] });
  });

  it("answers publish: [] and republishes nothing for a rename", async () => {
    updateMachine.mockResolvedValue([null, { machine, republish: false }]);
    const res = response();

    await updateMachineController(request(MACHINE, { name: "VM-001" }), res as unknown as Response);

    expect(publishSlotState).not.toHaveBeenCalled();
    expect(res.body).toEqual({ ...machine, publish: [] });
  });

  // The save stands: a failed publish is logged, as after a slot price edit.
  it("answers the saved machine with publish: [] when the publish fails", async () => {
    updateMachine.mockResolvedValue([null, { machine, republish: true }]);
    publishSlotState.mockResolvedValue([{ reason: "UNKNOWN_ERROR", message: "broker down" }, null]);
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const res = response();

    await updateMachineController(request(MACHINE, { queueFullPolicy: "stop_selling" }), res as unknown as Response);

    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ...machine, publish: [] });
    expect(watchSent).not.toHaveBeenCalled();
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining(MACHINE));
  });
});
