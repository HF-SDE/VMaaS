import { createSiteSchema, updateSiteSchema } from "@vmaas/shared/schemas";
import { describe, expect, it } from "vitest";

const SITE_ID = "11111111-1111-4111-8111-111111111111";

const create = (body: unknown) => createSiteSchema.safeParse({ body });
const update = (body: unknown) => updateSiteSchema.safeParse({ params: { id: SITE_ID }, body });

describe("createSiteSchema countryCode", () => {
  it("upper-cases two letters", () => {
    const result = create({ name: "HQ", countryCode: "dk" });
    expect(result.success).toBe(true);
    expect(result.data?.body.countryCode).toBe("DK");
  });

  it("rejects two characters that are not letters", () => {
    expect(create({ name: "HQ", countryCode: "12" }).success).toBe(false);
    expect(create({ name: "HQ", countryCode: "D1" }).success).toBe(false);
  });

  it("rejects a code that is not two long", () => {
    expect(create({ name: "HQ", countryCode: "DNK" }).success).toBe(false);
  });

  it("leaves a blank code out", () => {
    const result = create({ name: "HQ", countryCode: "" });
    expect(result.success).toBe(true);
    expect(result.data?.body.countryCode).toBeUndefined();
  });
});

describe("updateSiteSchema countryCode", () => {
  it("upper-cases two letters", () => {
    const result = update({ countryCode: "se" });
    expect(result.success).toBe(true);
    expect(result.data?.body.countryCode).toBe("SE");
  });

  it("rejects two characters that are not letters", () => {
    expect(update({ countryCode: "12" }).success).toBe(false);
  });

  it("clears the code when it is emptied", () => {
    const result = update({ countryCode: "" });
    expect(result.success).toBe(true);
    expect(result.data?.body.countryCode).toBeNull();
  });
});
