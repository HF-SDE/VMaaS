import { describe, expect, it } from "vitest"

import { roleWriteErrorMessage } from "../messages"

describe("roleWriteErrorMessage", () => {
  // A 409 is a taken name, the owner role, or a role still used by members or
  // pending invitations; only the backend's message says which.
  it("shows the backend's reason for a 409", () => {
    expect(
      roleWriteErrorMessage({
        reason: "Conflict",
        status: 409,
        message:
          "This role is used by pending invitations and cannot be deleted",
      })
    ).toBe("This role is used by pending invitations and cannot be deleted")
  })

  it("falls back to its own wording for a 409 without a message", () => {
    expect(roleWriteErrorMessage({ reason: "Conflict", status: 409 })).toBe(
      "That role name is taken, or the role is still in use."
    )
  })
})
