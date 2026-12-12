import { describe, expect, it } from "vitest"

import { publishErrorMessage, saveLayoutErrorMessage } from "../messages"

describe("publishErrorMessage", () => {
  // The server answers 422 both for a machine without slots and for a slot
  // without a pin; only the second should send the user looking for pins.
  it("tells a layout without slots apart from an unwired slot", () => {
    expect(publishErrorMessage(422, false)).toMatch(/has no slots yet/)
    expect(publishErrorMessage(422, true)).toMatch(/motor pin/)
  })
})

describe("saveLayoutErrorMessage", () => {
  // Saving works for claimed machines too, so a 404 only means a deleted one.
  it("does not blame a 404 on the machine being claimed", () => {
    expect(saveLayoutErrorMessage(404)).not.toMatch(/tenant/)
  })
})
