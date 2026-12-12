import { describe, expect, it } from "vitest"

import { settingsErrorMessage, settingsWriteErrorMessage } from "../messages"

describe("settingsErrorMessage", () => {
  // The protected layout already sends an unpaid organization to billing, so
  // a 402 here means the subscription lapsed between the two reads; the page
  // still has to say something rather than throw.
  it("words a lapsed subscription", () => {
    expect(settingsErrorMessage(402)).toMatch(/subscription/)
  })

  it("throws on a status it does not expect", () => {
    expect(() => settingsErrorMessage(418)).toThrow()
  })
})

describe("settingsWriteErrorMessage", () => {
  // Every role can read the settings, so a 403 on the write is the missing
  // tenant:manage, which among the default roles only the owner holds.
  it("names the owner on a 403", () => {
    expect(settingsWriteErrorMessage(403)).toBe(
      "Only the organization's owner can change its settings."
    )
  })

  it("words a lapsed subscription", () => {
    expect(settingsWriteErrorMessage(402)).toMatch(/subscription/)
  })
})
