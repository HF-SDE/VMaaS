import { beforeEach, describe, expect, it, vi } from "vitest";

const { slotFindMany, slotUpdate, slotCreateMany, machineFindUnique } = vi.hoisted(() => ({
  slotFindMany: vi.fn(),
  slotUpdate: vi.fn(),
  slotCreateMany: vi.fn(),
  machineFindUnique: vi.fn(),
}));

const tx = {
  slot: { findMany: slotFindMany, update: slotUpdate, createMany: slotCreateMany, deleteMany: vi.fn() },
  pin: { deleteMany: vi.fn(), createMany: vi.fn() },
  machine: { update: vi.fn() },
};

vi.mock("@/lib/prisma", () => ({
  prisma: {
    machine: { findUnique: machineFindUnique },
    $transaction: async (fn: (t: unknown) => Promise<unknown>) => fn(tx),
  },
}));

import { saveSlotLayoutService } from "@/api/services/machines.service";

const MACHINE = "33333333-3333-4333-8333-333333333333";
const SLOT_A = "11111111-1111-4111-8111-111111111111";

const keptSlot = { id: SLOT_A, slotNumber: 1, beginX: 0, endX: 0, beginY: 0, endY: 0, capacity: 10, pins: [] };
const newSlot = { slotNumber: 2, beginX: 1, endX: 1, beginY: 0, endY: 0, capacity: 10, pins: [] };

function body(slots: unknown[]) {
  return { machineId: MACHINE, columns: 4, rows: 4, stepsPerVend: 6400, slots } as never;
}

beforeEach(() => {
  for (const fn of [slotFindMany, slotUpdate, slotCreateMany, machineFindUnique]) fn.mockReset();
  machineFindUnique.mockResolvedValue({ id: MACHINE, slots: [{ id: SLOT_A, slotNumber: 1, quantity: 0 }] });
  slotFindMany.mockResolvedValue([{ id: SLOT_A, slotNumber: 1 }]);
  slotCreateMany.mockResolvedValue({ count: 1 });
});

describe("saveSlotLayoutService — capacity", () => {
  // The editor sends the capacity it loaded. The customer may have changed it
  // in the stock view since, and a layout save must not put the old value back.
  it("keeps an existing slot's stored capacity", async () => {
    await saveSlotLayoutService(body([keptSlot]));

    expect(slotUpdate).toHaveBeenLastCalledWith({
      where: { id: SLOT_A },
      data: { slotNumber: 1, beginX: 0, endX: 0, beginY: 0, endY: 0 },
    });
  });

  it("gives a new slot the capacity from the body", async () => {
    await saveSlotLayoutService(body([keptSlot, newSlot]));

    expect(slotCreateMany.mock.calls[0][0].data).toEqual([
      { slotNumber: 2, beginX: 1, endX: 1, beginY: 0, endY: 0, capacity: 10, machineId: MACHINE },
    ]);
  });
});
