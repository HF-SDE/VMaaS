import { resolveQueueFullPolicy } from "@vmaas/shared/lib/queue-full-policy";
import {
  createSiteSchema,
  queueFullPolicySchema,
  updateMachineSchema,
  updateSiteSchema,
  updateTenantSettingsSchema,
} from "@vmaas/shared/schemas";
import { DEFAULT_QUEUE_FULL_POLICY, QUEUE_FULL_POLICIES } from "@vmaas/shared/types/queue-full-policy";
import { describe, expect, it } from "vitest";

const SITE = "22222222-2222-4222-8222-222222222222";
const MACHINE = "33333333-3333-4333-8333-333333333333";

// The firmware reads these exact strings from the payload's `settings` block.
describe("QUEUE_FULL_POLICIES", () => {
  it("names the two policies the firmware knows, keep_selling first and default", () => {
    expect(QUEUE_FULL_POLICIES).toEqual(["keep_selling", "stop_selling"]);
    expect(DEFAULT_QUEUE_FULL_POLICY).toBe("keep_selling");
  });
});

describe("queueFullPolicySchema", () => {
  it("accepts both policies", () => {
    expect(queueFullPolicySchema.safeParse("keep_selling").success).toBe(true);
    expect(queueFullPolicySchema.safeParse("stop_selling").success).toBe(true);
  });

  it("rejects anything else, null included", () => {
    for (const value of ["KEEP_SELLING", "stop", "", null, undefined, 1]) {
      expect(queueFullPolicySchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("resolveQueueFullPolicy", () => {
  it("takes the machine's own policy first", () => {
    expect(resolveQueueFullPolicy("keep_selling", "stop_selling", "stop_selling")).toBe("keep_selling");
  });

  it("falls back to the site's when the machine has none", () => {
    expect(resolveQueueFullPolicy(null, "stop_selling", "keep_selling")).toBe("stop_selling");
  });

  it("falls back to the tenant's when neither the machine nor its site has one", () => {
    expect(resolveQueueFullPolicy(null, null, "stop_selling")).toBe("stop_selling");
  });

  // A machine with no site skips that level rather than stopping at it.
  it("skips a missing site", () => {
    expect(resolveQueueFullPolicy(null, undefined, "stop_selling")).toBe("stop_selling");
  });

  it("keeps selling when no level has a policy, as for a machine with no tenant", () => {
    expect(resolveQueueFullPolicy(null, null, null)).toBe("keep_selling");
    expect(resolveQueueFullPolicy(undefined, undefined, undefined)).toBe("keep_selling");
  });

  it("gives what a level inherits when its own value is left out", () => {
    // A site inherits the tenant's; a machine its site's, else the tenant's.
    expect(resolveQueueFullPolicy(null, null, "stop_selling")).toBe("stop_selling");
    expect(resolveQueueFullPolicy(null, "keep_selling", "stop_selling")).toBe("keep_selling");
  });
});

describe("updateTenantSettingsSchema", () => {
  const parse = (body: unknown) => updateTenantSettingsSchema.safeParse({ body });

  it("accepts either policy", () => {
    expect(parse({ queueFullPolicy: "stop_selling" }).data?.body).toEqual({ queueFullPolicy: "stop_selling" });
    expect(parse({ queueFullPolicy: "keep_selling" }).success).toBe(true);
  });

  // The organization is the level everything inherits from: it cannot inherit.
  it("rejects null", () => {
    expect(parse({ queueFullPolicy: null }).success).toBe(false);
  });

  it("rejects a missing or unknown policy", () => {
    expect(parse({}).success).toBe(false);
    expect(parse({ queueFullPolicy: "sometimes" }).success).toBe(false);
  });

  it("strips keys that are not settings", () => {
    expect(parse({ queueFullPolicy: "keep_selling", name: "Renamed" }).data?.body).toEqual({
      queueFullPolicy: "keep_selling",
    });
  });
});

describe("createSiteSchema, queueFullPolicy", () => {
  const parse = (extra: Record<string, unknown>) => createSiteSchema.safeParse({ body: { name: "Canteen", ...extra } });

  it("leaves it out when not sent, so the site inherits", () => {
    expect(parse({}).data?.body.queueFullPolicy).toBeUndefined();
  });

  it("accepts a policy of the site's own, and null for inherit", () => {
    expect(parse({ queueFullPolicy: "stop_selling" }).data?.body.queueFullPolicy).toBe("stop_selling");
    expect(parse({ queueFullPolicy: null }).data?.body.queueFullPolicy).toBeNull();
  });

  it("rejects an unknown policy", () => {
    expect(parse({ queueFullPolicy: "never" }).success).toBe(false);
  });
});

describe("updateSiteSchema, queueFullPolicy", () => {
  const parse = (body: Record<string, unknown>) => updateSiteSchema.safeParse({ params: { id: SITE }, body });

  it("accepts a body with only a policy", () => {
    expect(parse({ queueFullPolicy: "stop_selling" }).data?.body).toEqual({ queueFullPolicy: "stop_selling" });
  });

  // `null` is a write (back to inheriting), so it satisfies "at least one field".
  it("accepts a body with only queueFullPolicy: null", () => {
    const result = parse({ queueFullPolicy: null });

    expect(result.success).toBe(true);
    expect(result.data?.body.queueFullPolicy).toBeNull();
  });

  it("still rejects an empty body", () => {
    expect(parse({}).success).toBe(false);
  });

  it("rejects an unknown policy", () => {
    expect(parse({ queueFullPolicy: "stop" }).success).toBe(false);
  });
});

describe("updateMachineSchema, queueFullPolicy", () => {
  const parse = (body: Record<string, unknown>) => updateMachineSchema.safeParse({ params: { id: MACHINE }, body });

  it("accepts a body with only a policy", () => {
    expect(parse({ queueFullPolicy: "stop_selling" }).data?.body).toEqual({ queueFullPolicy: "stop_selling" });
  });

  it("accepts a body with only queueFullPolicy: null, which clears the machine's own value", () => {
    const result = parse({ queueFullPolicy: null });

    expect(result.success).toBe(true);
    expect(result.data?.body).toEqual({ queueFullPolicy: null });
  });

  it("still accepts name or site on their own", () => {
    expect(parse({ name: "VM-001" }).success).toBe(true);
    expect(parse({ siteId: SITE }).success).toBe(true);
  });

  it("still rejects an empty body", () => {
    expect(parse({}).success).toBe(false);
  });

  it("rejects an unknown policy", () => {
    expect(parse({ queueFullPolicy: "Stop_Selling" }).success).toBe(false);
  });
});
