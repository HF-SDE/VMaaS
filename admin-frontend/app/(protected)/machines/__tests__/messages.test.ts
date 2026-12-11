import { describe, expect, it } from "vitest"

import {
  machineWriteErrorMessage,
  machinesErrorMessage,
  slotWriteErrorMessage,
} from "../messages"

const helpers = [
  machinesErrorMessage,
  slotWriteErrorMessage,
  machineWriteErrorMessage,
]

describe("machine message helpers", () => {
  it("explain a 402 as a lapsed subscription", () => {
    // The subscription can lapse mid-session, and the backend then answers 402
    // to every tenant request.
    for (const message of helpers) {
      expect(message(402)).toBe(
        "This organization does not have an active subscription."
      )
    }
  })

  it("word an unlisted status as the generic failure rather than throwing", () => {
    // nginx answers 502/503/504 of its own; a throw here would crash the page.
    for (const message of helpers) {
      for (const status of [500, 502, 503, 504, 418]) {
        expect(message(status)).toBe(
          "An unexpected error occurred. Please try again."
        )
      }
    }
  })

  it("does not offer an archive for a blocked machine delete", () => {
    // Machines have no archive; the delete is refused while slots or sales
    // still reference the machine.
    expect(machineWriteErrorMessage(409)).toBe(
      "That machine has slots or sales, so it cannot be deleted."
    )
  })
})
