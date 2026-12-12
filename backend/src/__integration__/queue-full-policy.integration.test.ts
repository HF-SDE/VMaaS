import { randomUUID } from "node:crypto";

import {
  publishConfigurationService,
  publishSlotStateForSiteService,
  publishSlotStateForTenantService,
  publishSlotStateService,
} from "@/api/services/configuration.service";
import { getMachineByIdService, updateMachineService } from "@/api/services/machines.service";
import { getSiteByIdService, getSitesService, updateSiteService } from "@/api/services/sites.service";
import { getTenantSettingsService, updateTenantSettingsService } from "@/api/services/tenant-settings.service";
import { prisma } from "@/lib/prisma";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { type TenantData, createTenantWithData } from "./fixtures";

const USER = randomUUID();

let a: TenantData;

/** A wired, priced slot, so the machine can be published. */
async function addSlot(machineId: string) {
  await prisma.slot.create({
    data: {
      machineId,
      slotNumber: 1,
      beginX: 0,
      endX: 0,
      beginY: 0,
      endY: 0,
      capacity: 5,
      quantity: 3,
      price: 10,
      pins: { create: [{ machineId, number: 18 }] },
    },
  });
}

async function latestPayload(machineId: string) {
  const row = await prisma.machineConfiguration.findFirst({
    where: { machineId },
    orderBy: { version: "desc" },
    select: { payload: true },
  });
  return row?.payload as Record<string, unknown> | undefined;
}

async function addMachine(tenantId: string, siteId: string, queueFullPolicy: "keep_selling" | "stop_selling" | null) {
  return prisma.machine.create({
    data: {
      tenantId,
      siteId,
      queueFullPolicy,
      name: `machine ${randomUUID().slice(0, 8)}`,
      serialNumber: `TEST-${randomUUID()}`,
    },
  });
}

beforeAll(async () => {
  // No broker in this run: the publish is stored and its announcement logged.
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  a = await createTenantWithData("Q");
  await addSlot(a.machine.id);
});

describe("the queue-full policy, against the real schema", () => {
  it("defaults the tenant to keep_selling and leaves the site and machine inheriting", async () => {
    const [, settings] = await getTenantSettingsService(a.tenant.id);

    expect(settings).toEqual({ queueFullPolicy: "keep_selling" });
    expect(a.site.queueFullPolicy).toBeNull();
    expect(a.machine.queueFullPolicy).toBeNull();
  });

  it("answers what each level inherits", async () => {
    await updateTenantSettingsService(a.tenant.id, { queueFullPolicy: "stop_selling" });

    const [, site] = await getSiteByIdService(a.tenant.id, a.site.id);
    const [, sites] = await getSitesService(a.tenant.id);
    let [, machine] = await getMachineByIdService(a.tenant.id, a.machine.id);

    expect(site).toMatchObject({ queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling" });
    expect(sites?.[0]).toMatchObject({ queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling" });
    expect(machine).toMatchObject({ queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling" });

    const [, siteUpdate] = await updateSiteService(a.tenant.id, a.site.id, { queueFullPolicy: "keep_selling" });
    [, machine] = await getMachineByIdService(a.tenant.id, a.machine.id);

    expect(siteUpdate).toMatchObject({ republish: true, site: { queueFullPolicy: "keep_selling" } });
    expect(machine).toMatchObject({ queueFullPolicy: null, inheritedQueueFullPolicy: "keep_selling" });

    await updateSiteService(a.tenant.id, a.site.id, { queueFullPolicy: null });
  });

  it("publishes the effective policy in `settings`, and no `cash` block", async () => {
    const [error] = await publishConfigurationService(a.machine.id, USER);

    expect(error).toBeNull();
    const payload = await latestPayload(a.machine.id);
    expect(payload?.settings).toEqual({ queueFullPolicy: "stop_selling" });
    expect(Object.keys(payload ?? {}).sort()).toEqual(["prices", "settings", "stock", "wiring"]);
  });

  it("republishes a policy-only change once, and then reports it unchanged", async () => {
    const [, update] = await updateMachineService(a.tenant.id, a.machine.id, { queueFullPolicy: "keep_selling" });
    expect(update?.republish).toBe(true);

    const [, first] = await publishSlotStateService(a.machine.id, USER);
    const [, second] = await publishSlotStateService(a.machine.id, USER);

    // The fixture machine has never connected, so it picks the version up later.
    expect(first?.status).toBe("offline");
    expect((await latestPayload(a.machine.id))?.settings).toEqual({ queueFullPolicy: "keep_selling" });
    expect(second?.status).toBe("unchanged");
  });

  it("reaches exactly the machines that follow the level that changed", async () => {
    const t = await createTenantWithData("R");
    const ownSite = await prisma.site.create({
      data: { tenantId: t.tenant.id, name: `own ${randomUUID().slice(0, 8)}`, queueFullPolicy: "keep_selling" },
    });
    const inheriting = t.machine; // at a site with no policy, none of its own
    const own = await addMachine(t.tenant.id, t.site.id, "stop_selling");
    const atOwnSite = await addMachine(t.tenant.id, ownSite.id, null);

    const tenantWide = await publishSlotStateForTenantService(t.tenant.id, USER);
    const siteWide = await publishSlotStateForSiteService(t.tenant.id, ownSite.id, USER);

    // None of them was ever published, so each outcome is `not_published`;
    // what matters is which machines were reached.
    expect(tenantWide.map((o) => o.machineId)).toEqual([inheriting.id]);
    expect(siteWide.map((o) => o.machineId)).toEqual([atOwnSite.id]);
    expect([...tenantWide, ...siteWide].every((o) => o.status === "not_published")).toBe(true);
    expect(tenantWide.map((o) => o.machineId)).not.toContain(own.id);
  });
});
