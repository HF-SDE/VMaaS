import { beforeEach, describe, expect, it, vi } from "vitest";

const { tenantFindUnique, tenantUpdate } = vi.hoisted(() => ({
  tenantFindUnique: vi.fn(),
  tenantUpdate: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: { tenant: { findUnique: tenantFindUnique, update: tenantUpdate } },
}));

import { getTenantSettingsService, updateTenantSettingsService } from "@/api/services/tenant-settings.service";

const TENANT = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  tenantFindUnique.mockReset();
  tenantUpdate.mockReset();
  tenantUpdate.mockImplementation(async (args: { data: { queueFullPolicy: string } }) => ({
    queueFullPolicy: args.data.queueFullPolicy,
  }));
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("getTenantSettingsService", () => {
  it("answers the tenant's queue-full policy and nothing else of the row", async () => {
    tenantFindUnique.mockResolvedValue({ queueFullPolicy: "stop_selling" });

    const [error, settings] = await getTenantSettingsService(TENANT);

    expect(error).toBeNull();
    expect(settings).toEqual({ queueFullPolicy: "stop_selling" });
    expect(tenantFindUnique.mock.calls[0][0]).toEqual({ where: { id: TENANT }, select: { queueFullPolicy: true } });
  });

  // requireTenant lets a superadmin through for any id, existing or not.
  it("answers TENANT_NOT_FOUND for an id that names no tenant", async () => {
    tenantFindUnique.mockResolvedValue(null);

    const [error] = await getTenantSettingsService(TENANT);

    expect(error?.reason).toBe("TENANT_NOT_FOUND");
  });

  it("answers UNKNOWN_ERROR rather than throwing", async () => {
    tenantFindUnique.mockRejectedValue(new Error("connection lost"));

    const [error] = await getTenantSettingsService(TENANT);

    expect(error?.reason).toBe("UNKNOWN_ERROR");
  });
});

describe("updateTenantSettingsService", () => {
  it("saves the policy on the tenant and asks for a republish when it changed", async () => {
    tenantFindUnique.mockResolvedValue({ queueFullPolicy: "keep_selling" });

    const [error, result] = await updateTenantSettingsService(TENANT, { queueFullPolicy: "stop_selling" });

    expect(error).toBeNull();
    expect(tenantUpdate.mock.calls[0][0]).toEqual({
      where: { id: TENANT },
      data: { queueFullPolicy: "stop_selling" },
      select: { queueFullPolicy: true },
    });
    expect(result).toEqual({ settings: { queueFullPolicy: "stop_selling" }, republish: true });
  });

  it("asks for no republish when the policy is the one already saved", async () => {
    tenantFindUnique.mockResolvedValue({ queueFullPolicy: "stop_selling" });

    const [, result] = await updateTenantSettingsService(TENANT, { queueFullPolicy: "stop_selling" });

    expect(result).toEqual({ settings: { queueFullPolicy: "stop_selling" }, republish: false });
  });

  it("answers TENANT_NOT_FOUND and writes nothing for an id that names no tenant", async () => {
    tenantFindUnique.mockResolvedValue(null);

    const [error] = await updateTenantSettingsService(TENANT, { queueFullPolicy: "stop_selling" });

    expect(error?.reason).toBe("TENANT_NOT_FOUND");
    expect(tenantUpdate).not.toHaveBeenCalled();
  });

  it("answers UNKNOWN_ERROR when the write fails", async () => {
    tenantFindUnique.mockResolvedValue({ queueFullPolicy: "keep_selling" });
    tenantUpdate.mockRejectedValue(new Error("connection lost"));

    const [error] = await updateTenantSettingsService(TENANT, { queueFullPolicy: "stop_selling" });

    expect(error?.reason).toBe("UNKNOWN_ERROR");
  });
});
