import { beforeEach, describe, expect, it, vi } from "vitest";

const { machineFindFirst, machineUpdateMany, siteCount } = vi.hoisted(() => ({
  machineFindFirst: vi.fn(),
  machineUpdateMany: vi.fn(),
  siteCount: vi.fn(),
}));

// The KPI block the detail read adds is not under test here: every aggregate
// answers "nothing happened", through a passthrough `$transaction`.
vi.mock("@/lib/prisma", () => ({
  prisma: {
    machine: { findFirst: machineFindFirst, updateMany: machineUpdateMany },
    site: { count: siteCount },
    sale: { aggregate: vi.fn(async () => ({ _sum: { price: null }, _count: 0 })), findFirst: vi.fn(async () => null) },
    slot: {
      aggregate: vi.fn(async () => ({ _sum: { quantity: null, capacity: null }, _count: 0 })),
      count: vi.fn(async () => 0),
    },
    securityAlert: { count: vi.fn(async () => 0) },
    $transaction: vi.fn(async (queries: unknown[]) => Promise.all(queries as Promise<unknown>[])),
  },
}));

import { getMachineByIdService, updateMachineService } from "@/api/services/machines.service";

const TENANT = "11111111-1111-4111-8111-111111111111";
const SITE = "22222222-2222-4222-8222-222222222222";
const OTHER_SITE = "55555555-5555-4555-8555-555555555555";
const MACHINE = "33333333-3333-4333-8333-333333333333";

/** A machine row as the detail read gets it: the site's and the tenant's policy ride along. */
function detailRow(machinePolicy: string | null, sitePolicy: string | null, tenantPolicy = "keep_selling") {
  return {
    id: MACHINE,
    name: "VM-001",
    tenantId: TENANT,
    siteId: SITE,
    queueFullPolicy: machinePolicy,
    site: { id: SITE, name: "Canteen", city: null, queueFullPolicy: sitePolicy },
    tenant: { queueFullPolicy: tenantPolicy },
    _count: { slots: 0, sales: 0 },
  };
}

beforeEach(() => {
  for (const fn of [machineFindFirst, machineUpdateMany, siteCount]) fn.mockReset();
  machineUpdateMany.mockResolvedValue({ count: 1 });
  siteCount.mockResolvedValue(1);
});

describe("getMachineByIdService, inheritedQueueFullPolicy", () => {
  it("inherits the site's policy when the site has one", async () => {
    machineFindFirst.mockResolvedValue(detailRow(null, "stop_selling", "keep_selling"));

    const [error, machine] = await getMachineByIdService(TENANT, MACHINE);

    expect(error).toBeNull();
    expect(machine).toMatchObject({ queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling" });
  });

  it("inherits the tenant's policy when the site has none", async () => {
    machineFindFirst.mockResolvedValue(detailRow("keep_selling", null, "stop_selling"));

    const [, machine] = await getMachineByIdService(TENANT, MACHINE);

    expect(machine).toMatchObject({ queueFullPolicy: "keep_selling", inheritedQueueFullPolicy: "stop_selling" });
  });

  // The site keeps the shape every machine read gives it, and the tenant row
  // is read only to work the inherited value out.
  it("answers the site as before, and no tenant object", async () => {
    machineFindFirst.mockResolvedValue(detailRow(null, "stop_selling"));

    const [, machine] = await getMachineByIdService(TENANT, MACHINE);

    expect(machine?.site).toEqual({ id: SITE, name: "Canteen", city: null });
    expect(machine).not.toHaveProperty("tenant");
    const include = machineFindFirst.mock.calls[0][0].include;
    expect(include.site.select.queueFullPolicy).toBe(true);
    expect(include.tenant).toEqual({ select: { queueFullPolicy: true } });
  });
});

// The controller republishes the machine when `republish` says so
// (controllers/__tests__/queue-full-policy-republish.test.ts).
describe("updateMachineService, queueFullPolicy", () => {
  it("saves a policy of the machine's own and asks for a republish", async () => {
    machineFindFirst
      .mockResolvedValueOnce({ siteId: SITE, queueFullPolicy: null })
      .mockResolvedValueOnce(detailRow("stop_selling", null));

    const [error, result] = await updateMachineService(TENANT, MACHINE, { queueFullPolicy: "stop_selling" });

    expect(error).toBeNull();
    expect(machineFindFirst.mock.calls[0][0]).toEqual({
      where: { id: MACHINE, tenantId: TENANT },
      select: { siteId: true, queueFullPolicy: true },
    });
    expect(machineUpdateMany.mock.calls[0][0]).toEqual({
      where: { id: MACHINE, tenantId: TENANT },
      data: { queueFullPolicy: "stop_selling" },
    });
    expect(result?.republish).toBe(true);
    expect(result?.machine).toMatchObject({
      queueFullPolicy: "stop_selling",
      inheritedQueueFullPolicy: "keep_selling",
    });
  });

  it("asks for a republish when the machine's own policy is cleared back to inheriting", async () => {
    machineFindFirst
      .mockResolvedValueOnce({ siteId: SITE, queueFullPolicy: "stop_selling" })
      .mockResolvedValueOnce(detailRow(null, null));

    const [, result] = await updateMachineService(TENANT, MACHINE, { queueFullPolicy: null });

    expect(machineUpdateMany.mock.calls[0][0].data).toEqual({ queueFullPolicy: null });
    expect(result?.republish).toBe(true);
  });

  // Another site may have another policy, which the machine then follows.
  it("asks for a republish of a machine moved to another site", async () => {
    machineFindFirst
      .mockResolvedValueOnce({ siteId: SITE, queueFullPolicy: null })
      .mockResolvedValueOnce(detailRow(null, "stop_selling"));

    const [, result] = await updateMachineService(TENANT, MACHINE, { siteId: OTHER_SITE });

    expect(result?.republish).toBe(true);
  });

  it("asks for no republish when the policy and site sent are the ones already saved", async () => {
    machineFindFirst
      .mockResolvedValueOnce({ siteId: SITE, queueFullPolicy: "stop_selling" })
      .mockResolvedValueOnce(detailRow("stop_selling", null));

    const [, result] = await updateMachineService(TENANT, MACHINE, {
      name: "VM-001",
      siteId: SITE,
      queueFullPolicy: "stop_selling",
    });

    expect(result?.republish).toBe(false);
  });

  it("neither reads the old values nor asks for a republish for a rename", async () => {
    machineFindFirst.mockResolvedValueOnce(detailRow(null, null));

    const [, result] = await updateMachineService(TENANT, MACHINE, { name: "Renamed" });

    expect(machineFindFirst).toHaveBeenCalledTimes(1); // the detail read only
    expect(result?.republish).toBe(false);
  });

  it("answers MACHINE_NOT_FOUND and writes nothing for a machine of another tenant", async () => {
    machineFindFirst.mockResolvedValueOnce(null);

    const [error] = await updateMachineService(TENANT, MACHINE, { queueFullPolicy: "stop_selling" });

    expect(error?.reason).toBe("MACHINE_NOT_FOUND");
    expect(machineUpdateMany).not.toHaveBeenCalled();
  });

  it("still answers SITE_NOT_FOUND first for a site of another tenant", async () => {
    siteCount.mockResolvedValue(0);

    const [error] = await updateMachineService(TENANT, MACHINE, {
      siteId: OTHER_SITE,
      queueFullPolicy: "stop_selling",
    });

    expect(error?.reason).toBe("SITE_NOT_FOUND");
    expect(machineUpdateMany).not.toHaveBeenCalled();
  });
});
