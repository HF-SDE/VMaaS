import { createProductSchema, updateProductSchema } from "@vmaas/shared/schemas";
import { describe, expect, it } from "vitest";

const PRODUCT_ID = "11111111-1111-4111-8111-111111111111";

const create = (body: unknown) => createProductSchema.safeParse({ body });
const update = (body: unknown) => updateProductSchema.safeParse({ params: { id: PRODUCT_ID }, body });

describe("createProductSchema", () => {
  it("trims the name", () => {
    const result = create({ name: "  Cola  ", price: 15 });
    expect(result.success).toBe(true);
    expect(result.data?.body.name).toBe("Cola");
  });

  it("rejects a name of only spaces", () => {
    expect(create({ name: "   ", price: 15 }).success).toBe(false);
  });
});

describe("updateProductSchema", () => {
  it("trims the name", () => {
    const result = update({ name: "  Cola  " });
    expect(result.success).toBe(true);
    expect(result.data?.body.name).toBe("Cola");
  });

  it("rejects a name of only spaces", () => {
    expect(update({ name: "   " }).success).toBe(false);
  });
});
