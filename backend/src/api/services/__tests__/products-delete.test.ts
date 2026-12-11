import { beforeEach, describe, expect, it, vi } from "vitest";

const { productFindFirst, productDelete } = vi.hoisted(() => {
  return {
    productFindFirst: vi.fn(),
    productDelete: vi.fn(),
  };
});

vi.mock("@/lib/prisma", () => ({
  prisma: {
    product: { findFirst: productFindFirst, delete: productDelete },
  },
}));

vi.mock("@sentry/node", () => ({ captureException: vi.fn() }));

import { Prisma } from "@/generated/prisma/client";

import { deleteProductService } from "@/api/services/products.service";

const TENANT = "11111111-1111-4111-8111-111111111111";
const PRODUCT = "22222222-2222-4222-8222-222222222222";

function usage(slots: number, sales: number) {
  return { _count: { slots, sales } };
}

function knownError(code: string) {
  return new Prisma.PrismaClientKnownRequestError("Prisma error", {
    code,
    clientVersion: "test",
  });
}

describe("deleteProductService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("deletes an unused product", async () => {
    productFindFirst.mockResolvedValue(usage(0, 0));
    productDelete.mockResolvedValue({});

    const [error, result] = await deleteProductService(TENANT, PRODUCT);

    expect(error).toBeNull();
    expect(result).toEqual({ deletedProductId: PRODUCT });
    expect(productDelete).toHaveBeenCalledWith({ where: { id: PRODUCT, tenantId: TENANT } });
  });

  it("answers PRODUCT_NOT_FOUND when the product is not in the tenant", async () => {
    productFindFirst.mockResolvedValue(null);

    const [error] = await deleteProductService(TENANT, PRODUCT);

    expect(error?.reason).toBe("PRODUCT_NOT_FOUND");
    expect(productDelete).not.toHaveBeenCalled();
  });

  it.each([
    [1, 0],
    [0, 1],
  ])("answers PRODUCT_IN_USE with %i slots and %i sales", async (slots, sales) => {
    productFindFirst.mockResolvedValue(usage(slots, sales));

    const [error] = await deleteProductService(TENANT, PRODUCT);

    expect(error?.reason).toBe("PRODUCT_IN_USE");
    expect(productDelete).not.toHaveBeenCalled();
  });

  it("answers PRODUCT_NOT_FOUND when the row vanished before the delete (P2025)", async () => {
    productFindFirst.mockResolvedValue(usage(0, 0));
    productDelete.mockRejectedValue(knownError("P2025"));

    const [error] = await deleteProductService(TENANT, PRODUCT);

    expect(error?.reason).toBe("PRODUCT_NOT_FOUND");
  });

  it("answers PRODUCT_REFERENCED when a reference appeared before the delete (P2003)", async () => {
    productFindFirst.mockResolvedValue(usage(0, 0));
    productDelete.mockRejectedValue(knownError("P2003"));

    const [error] = await deleteProductService(TENANT, PRODUCT);

    expect(error?.reason).toBe("PRODUCT_REFERENCED");
  });

  it("answers UNKNOWN_ERROR for an unanticipated failure", async () => {
    productFindFirst.mockResolvedValue(usage(0, 0));
    productDelete.mockRejectedValue(new Error("connection lost"));

    const [error] = await deleteProductService(TENANT, PRODUCT);

    expect(error?.reason).toBe("UNKNOWN_ERROR");
  });
});
