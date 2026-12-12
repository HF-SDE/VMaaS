import { STEPS_PER_VEND_MAX, STEPS_PER_VEND_MIN } from "@vmaas/shared/lib/gpio";
import { resolveQueueFullPolicy } from "@vmaas/shared/lib/queue-full-policy";
import type { QueueFullPolicy } from "@vmaas/shared/types/queue-full-policy";

/**
 * Builds the JSON a machine fetches from `GET /api/device/configuration`.
 *
 * The shape is not ours to choose: Main-Controller keeps the fetched payload
 * as its cache of MachineConfiguration.payload and reads `prices`, `stock`
 * and `settings` out of it. `wiring` is shaped as Motorcontrol's own
 * config.json so Main-Controller forwards it without translating between two
 * schemas.
 *
 * Pure on purpose: the payload is the contract with two firmwares, and a
 * function over plain rows can be tested exhaustively without a database.
 *
 * `wiring.motor` carries the machine's `stepsPerVend`, which the device's
 * parser requires; a change to it is therefore wiring drift.
 *
 * Everything in the payload is owned by the backend. The machine's coin
 * calibration (pulse values, currency, timeouts) is not: the machine keeps it
 * in a file of its own (cash.json) and the payload has no `cash` block.
 * Versions stored before that may still hold `cash: {}`; readers of stored
 * payloads ignore it, and a new version never carries it forward (see
 * storedLayout()).
 */

/** Motorcontrol's slot table schema version. v1's scalar `pin` is gone. */
export const WIRING_SCHEMA_VERSION = 2;

export type PayloadSlot = {
  slotNumber: number;
  price: number | null;
  product: { price: number } | null;
  pins: { number: number }[];
};

export type WiringSlot = { slot: number; pins: number[] };

/** Motorcontrol's `motor` block: the STEP pulse count every vend on this machine emits. */
export type WiringMotor = { stepsPerVend: number };

/** "Sales of this ledger are booked up to and including asOfSequence." */
export type StockAck = { ledger: string; asOfSequence: number };

/**
 * The `stock` block: per slot the quantity the backend knows and when the slot
 * was last counted, plus one ack per ledger the machine recently sold under,
 * saying which of its sales that quantity already reflects. The machine
 * subtracts its own sales no ack covers (spec: slot stock).
 */
export type StockBlock = {
  acks: StockAck[];
  slots: { slot: number; quantity: number; countedAt: string | null }[];
};

/**
 * The `settings` block: the machine's general settings, owned by the backend
 * and replaced whole by the machine on every publish. Each field is the
 * effective value for this machine, already resolved through its site and
 * tenant, so the machine never has to know where a value came from.
 *
 * - `queueFullPolicy`: what the machine does when its queue of unsent sales
 *   is full, exactly `"keep_selling"` or `"stop_selling"`.
 *
 * A new setting goes here and in buildSettings().
 */
export type MachineSettings = { queueFullPolicy: QueueFullPolicy };

export type ConfigurationPayload = {
  prices: { slot: number; priceMinor: number }[];
  wiring: { version: typeof WIRING_SCHEMA_VERSION; motor: WiringMotor; slots: WiringSlot[] };
  /** Added at publish time from the live slots; absent from buildConfigurationPayload()'s result. */
  stock?: StockBlock;
  /**
   * Added at publish time from the live values, rollbacks included: they are
   * the owner's current choices, not part of a reviewed layout. Absent from
   * buildConfigurationPayload()'s result and from versions published before
   * the block existed.
   */
  settings?: MachineSettings;
};

/** Major units to minor, as the firmware counts coins in minor units. */
function toMinor(major: number): number {
  return Math.round(major * 100);
}

/**
 * @returns The slot numbers with no pins. Publishing is refused while this is
 *          non-empty: a half-finished wiring must not reach hardware.
 */
export function findUnwiredSlots(slots: PayloadSlot[]): number[] {
  return slots.filter((slot) => slot.pins.length === 0).map((slot) => slot.slotNumber);
}

/** A Prisma row as this module sees it: Decimals are `unknown` until converted. */
type PayloadSlotRow = {
  slotNumber: number;
  price: unknown;
  product: { price: unknown } | null;
  pins: { number: number }[];
};

/**
 * Prisma rows to the plain shape the builder takes.
 *
 * `Number(null)` is 0 and 0 is a legitimate price, so a null price is
 * preserved rather than converted — that null is what makes the builder fall
 * back to the product's price instead of selling a free item.
 */
export function toPayloadSlots(rows: PayloadSlotRow[]): PayloadSlot[] {
  return rows.map((row) => ({
    slotNumber: row.slotNumber,
    price: row.price === null ? null : Number(row.price),
    product: row.product ? { price: Number(row.product.price) } : null,
    pins: row.pins,
  }));
}

/**
 * The payload's `prices` block, in slot order. A slot's own price wins over
 * its product's; a slot with neither is left out, which the machine reads as
 * "not for sale".
 */
export function buildPrices(slots: PayloadSlot[]): ConfigurationPayload["prices"] {
  return [...slots]
    .sort((a, b) => a.slotNumber - b.slotNumber)
    .flatMap((slot) => {
      const major = slot.price ?? slot.product?.price ?? null;
      if (major === null) return [];
      return [{ slot: slot.slotNumber, priceMinor: toMinor(major) }];
    });
}

/** The `stock` block, slots in order. A negative quantity is published as 0. */
export function buildStock(
  slots: { slotNumber: number; quantity: number; countedAt: Date | null }[],
  acks: StockAck[],
): StockBlock {
  return {
    acks,
    slots: [...slots]
      .sort((a, b) => a.slotNumber - b.slotNumber)
      .map((s) => ({
        slot: s.slotNumber,
        quantity: Math.max(0, s.quantity),
        countedAt: s.countedAt?.toISOString() ?? null,
      })),
  };
}

/** One level's own values, `null`/`undefined` meaning "inherit". */
export type SettingsLevel = { queueFullPolicy?: QueueFullPolicy | null } | null | undefined;

/**
 * The `settings` block for a machine, from its own values and the two levels
 * it inherits from: the nearest level with a value wins (machine, site,
 * tenant; see resolveQueueFullPolicy). Every key is always present, defaults
 * included, so the machine is told each setting rather than left to assume
 * one.
 */
export function buildSettings(machine: SettingsLevel, site: SettingsLevel, tenant: SettingsLevel): MachineSettings {
  return {
    queueFullPolicy: resolveQueueFullPolicy(machine?.queueFullPolicy, site?.queueFullPolicy, tenant?.queueFullPolicy),
  };
}

export function buildConfigurationPayload(slots: PayloadSlot[], motor: WiringMotor): ConfigurationPayload {
  if (
    !Number.isInteger(motor.stepsPerVend) ||
    motor.stepsPerVend < STEPS_PER_VEND_MIN ||
    motor.stepsPerVend > STEPS_PER_VEND_MAX
  ) {
    throw new Error(
      `stepsPerVend must be an integer ${STEPS_PER_VEND_MIN}-${STEPS_PER_VEND_MAX}, got ${String(motor.stepsPerVend)}`,
    );
  }

  const ordered = [...slots].sort((a, b) => a.slotNumber - b.slotNumber);

  return {
    prices: buildPrices(ordered),
    wiring: {
      version: WIRING_SCHEMA_VERSION,
      motor: { stepsPerVend: motor.stepsPerVend },
      slots: ordered.map((slot) => ({
        slot: slot.slotNumber,
        pins: slot.pins.map((pin) => pin.number).sort((a, b) => a - b),
      })),
    },
  };
}

/**
 * The reviewed part of a stored version, its `prices` and `wiring`: what a
 * rollback restores, and where a slot-state publish takes the wiring from.
 * Nothing else is carried into a new version: `stock` and `settings` are
 * always rebuilt from the live rows, and a `cash: {}` left in a version
 * stored before the payload dropped that block must not come back.
 *
 * A block the stored version lacks stays absent rather than becoming
 * `undefined`, so the result serialises to exactly the blocks it has.
 */
export function storedLayout(stored: unknown): Pick<ConfigurationPayload, "prices" | "wiring"> {
  const source = (stored !== null && typeof stored === "object" ? stored : {}) as Partial<ConfigurationPayload>;
  const layout: Partial<ConfigurationPayload> = {};
  if (source.prices !== undefined) layout.prices = source.prices;
  if (source.wiring !== undefined) layout.wiring = source.wiring;
  return layout as Pick<ConfigurationPayload, "prices" | "wiring">;
}

/**
 * JSON with every object's keys sorted, recursively. Postgres jsonb stores keys
 * by length then bytewise, so a payload read back from `machine_configurations`
 * never has the builder's key order; comparing the raw JSON text would report
 * drift on every load. Arrays keep their order: slot and pin order IS content.
 */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
  }
  if (value === undefined) return "undefined";
  return JSON.stringify(value);
}

/**
 * What differs between the machine's current rows and what was last published.
 *
 * The blocks are compared separately because they move for different
 * reasons: `prices` changes when a tenant edits a slot price in their own UI,
 * `wiring` changes only in the layout editor, `stock` with sales and counts,
 * and `settings` when the owner changes a setting of the machine, its site or
 * the organization. Reporting one boolean would make a price edit look like
 * an unpublished rewiring.
 *
 * Compared on canonical JSON (keys sorted recursively), not the raw JSON text:
 * jsonb does not preserve key order, so a payload read back from the database
 * never matches the builder's key order byte for byte even when nothing
 * changed. Array order is still significant — a slot's pins and the slot list
 * itself are compared in the order they appear. `prices` never showed this bug
 * only because jsonb's length-then-bytewise key order (`slot` before
 * `priceMinor`) happens to already match the builder's, so nobody should "fix"
 * prices separately from wiring.
 *
 * Keys outside the four blocks are ignored, so a stored version that still
 * holds the old `cash: {}` compares like one without it.
 *
 * @returns `true` for a block that DIFFERS.
 */
export function comparePayloads(
  current: ConfigurationPayload,
  published: unknown,
): { wiring: boolean; prices: boolean; stock: boolean; settings: boolean } {
  const stored = published as Partial<ConfigurationPayload> | null;

  if (stored === null || typeof stored !== "object") {
    return { wiring: true, prices: true, stock: true, settings: true };
  }

  return {
    wiring: stored.wiring === undefined || canonicalJson(current.wiring) !== canonicalJson(stored.wiring),
    prices: stored.prices === undefined || canonicalJson(current.prices) !== canonicalJson(stored.prices),
    stock: stored.stock === undefined || canonicalJson(current.stock) !== canonicalJson(stored.stock),
    // A version published before the block existed has no `settings`: that
    // machine has never been told its settings, so it counts as changed.
    settings: stored.settings === undefined || canonicalJson(current.settings) !== canonicalJson(stored.settings),
  };
}
