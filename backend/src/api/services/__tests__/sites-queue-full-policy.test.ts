import { beforeEach, describe, expect, it, vi } from "vitest";

const { siteFindFirst, siteFindMany, siteUpdateMany, siteCreate } = vi.hoisted(() => ({
  siteFindFirst: vi.fn(),
  siteFindMany: vi.fn(),
  siteUpdateMany: vi.fn(),
  siteCreate: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    site: { findFirst: siteFindFirst, findMany: siteFindMany, updateMany: siteUpdateMany, create: siteCreate },
  },
}));

import {
  createSiteService,
  getSiteByIdService,
  getSitesService,
  updateSiteService,
} from "@/api/services/sites.service";

const TENANT = "11111111-1111-4111-8111-111111111111";
const SITE = "22222222-2222-4222-8222-222222222222";

/** A site row as `getSiteByIdService` reads it: with the tenant's policy and the machine count. */
function siteRow(queueFullPolicy: string | null, tenantPolicy = "keep_selling") {
  return {
    id: SITE,
    tenantId: TENANT,
    name: "Canteen",
    queueFullPolicy,
    tenant: { queueFullPolicy: tenantPolicy },
    _count: { machines: 2 },
  };
}

beforeEach(() => {
  for (const fn of [siteFindFirst, siteFindMany, siteUpdateMany, siteCreate]) fn.mockReset();
  siteUpdateMany.mockResolvedValue({ count: 1 });
});

describe("site reads, inheritedQueueFullPolicy", () => {
  it("answers the detail with the tenant's policy as the inherited one, and no tenant object", async () => {
    siteFindFirst.mockResolvedValue(siteRow(null, "stop_selling"));

    const [error, site] = await getSiteByIdService(TENANT, SITE);

    expect(error).toBeNull();
    expect(site).toMatchObject({ queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling", machineCount: 2 });
    expect(site).not.toHaveProperty("tenant");
    expect(siteFindFirst.mock.calls[0][0].include.tenant).toEqual({ select: { queueFullPolicy: true } });
  });

  // The inherited value is the tenant's even for a site with its own: the form
  // shows what clearing the site's value would fall back to.
  it("answers the tenant's policy as inherited beside a site's own", async () => {
    siteFindFirst.mockResolvedValue(siteRow("stop_selling", "keep_selling"));

    const [, site] = await getSiteByIdService(TENANT, SITE);

    expect(site).toMatchObject({ queueFullPolicy: "stop_selling", inheritedQueueFullPolicy: "keep_selling" });
  });

  it("answers every row of the list with the inherited policy", async () => {
    siteFindMany.mockResolvedValue([
      { id: "s-1", queueFullPolicy: null, tenant: { queueFullPolicy: "stop_selling" } },
      { id: "s-2", queueFullPolicy: "keep_selling", tenant: { queueFullPolicy: "stop_selling" } },
    ]);

    const [, sites] = await getSitesService(TENANT);

    expect(sites).toEqual([
      { id: "s-1", queueFullPolicy: null, inheritedQueueFullPolicy: "stop_selling" },
      { id: "s-2", queueFullPolicy: "keep_selling", inheritedQueueFullPolicy: "stop_selling" },
    ]);
  });

  it("creates a site with a policy of its own and answers the inherited one", async () => {
    siteCreate.mockImplementation(async (args: { data: Record<string, unknown> }) => ({
      id: SITE,
      ...args.data,
      tenant: { queueFullPolicy: "keep_selling" },
    }));

    const [, site] = await createSiteService(TENANT, { name: "Canteen", queueFullPolicy: "stop_selling" });

    expect(siteCreate.mock.calls[0][0].data).toEqual({
      name: "Canteen",
      queueFullPolicy: "stop_selling",
      tenantId: TENANT,
    });
    expect(site).toMatchObject({ queueFullPolicy: "stop_selling", inheritedQueueFullPolicy: "keep_selling" });
  });
});

// The controller republishes the site's machines when `republish` says so
// (controllers/__tests__/queue-full-policy-republish.test.ts).
describe("updateSiteService, queueFullPolicy", () => {
  it("saves a changed policy and asks for a republish", async () => {
    siteFindFirst.mockResolvedValueOnce({ queueFullPolicy: null }).mockResolvedValueOnce(siteRow("stop_selling"));

    const [error, result] = await updateSiteService(TENANT, SITE, { queueFullPolicy: "stop_selling" });

    expect(error).toBeNull();
    expect(siteFindFirst.mock.calls[0][0]).toEqual({
      where: { id: SITE, tenantId: TENANT },
      select: { queueFullPolicy: true },
    });
    expect(siteUpdateMany.mock.calls[0][0]).toEqual({
      where: { id: SITE, tenantId: TENANT },
      data: { queueFullPolicy: "stop_selling" },
    });
    expect(result?.republish).toBe(true);
    expect(result?.site).toMatchObject({ queueFullPolicy: "stop_selling", inheritedQueueFullPolicy: "keep_selling" });
  });

  it("asks for a republish when the site's own policy is cleared back to inheriting", async () => {
    siteFindFirst.mockResolvedValueOnce({ queueFullPolicy: "stop_selling" }).mockResolvedValueOnce(siteRow(null));

    const [, result] = await updateSiteService(TENANT, SITE, { queueFullPolicy: null });

    expect(siteUpdateMany.mock.calls[0][0].data).toEqual({ queueFullPolicy: null });
    expect(result?.republish).toBe(true);
  });

  // The edit form may send every field: an address edit must not publish
  // every machine at the site.
  it("asks for no republish when the policy sent is the one already saved", async () => {
    siteFindFirst
      .mockResolvedValueOnce({ queueFullPolicy: "stop_selling" })
      .mockResolvedValueOnce(siteRow("stop_selling"));

    const [, result] = await updateSiteService(TENANT, SITE, { name: "Canteen", queueFullPolicy: "stop_selling" });

    expect(result?.republish).toBe(false);
  });

  it("neither reads the old policy nor asks for a republish for a write without one", async () => {
    siteFindFirst.mockResolvedValueOnce(siteRow(null));

    const [, result] = await updateSiteService(TENANT, SITE, { name: "Canteen" });

    expect(siteFindFirst).toHaveBeenCalledTimes(1); // the detail read only
    expect(result?.republish).toBe(false);
  });

  it("answers SITE_NOT_FOUND and writes nothing for a site of another tenant", async () => {
    siteFindFirst.mockResolvedValueOnce(null);

    const [error] = await updateSiteService(TENANT, SITE, { queueFullPolicy: "stop_selling" });

    expect(error?.reason).toBe("SITE_NOT_FOUND");
    expect(siteUpdateMany).not.toHaveBeenCalled();
  });
});
