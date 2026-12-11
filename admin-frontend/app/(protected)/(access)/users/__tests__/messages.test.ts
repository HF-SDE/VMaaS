import { describe, expect, it } from "vitest"

import { memberWriteErrorMessage } from "../messages"

describe("memberWriteErrorMessage", () => {
  // Only the backend knows a member is the last owner; the bare status text
  // ("Conflict") said nothing about it.
  it("shows the backend's own reason for a refusal", () => {
    expect(
      memberWriteErrorMessage({
        reason: "Conflict",
        status: 409,
        message: "The last owner cannot be removed.",
      })
    ).toBe("The last owner cannot be removed.")
  })

  it("falls back to its own wording when the backend sent none", () => {
    expect(
      memberWriteErrorMessage({ reason: "Bad Gateway", status: 502 })
    ).toBe("That member could not be changed. Reload the page and try again.")
  })

  it("keeps its own wording for sign-in and permission failures", () => {
    expect(
      memberWriteErrorMessage({
        reason: "Unauthorized",
        status: 401,
        message: "Unauthorized",
      })
    ).toBe("Your session has expired. Sign in again.")
    expect(
      memberWriteErrorMessage({
        reason: "Forbidden",
        status: 403,
        message: "Missing permission: user:manage",
      })
    ).toBe("You do not have permission to change members.")
  })
})
