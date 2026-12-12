import { describe, expect, it } from "vitest"
import { readResponse } from "@/lib/data/fetch-helpers"

describe("readResponse", () => {
  it("parses a JSON body", async () => {
    const [error, data] = await readResponse(
      new Response(JSON.stringify({ id: "r1" }), { status: 200 })
    )

    expect(error).toBeNull()
    expect(data).toEqual({ id: "r1" })
  })

  // Removing a member answers 204. Parsing that as JSON threw after the delete
  // had already happened, so the caller never heard it succeeded.
  it("treats 204 No Content as a success with no data", async () => {
    const [error, data] = await readResponse(
      new Response(null, { status: 204 })
    )

    expect(error).toBeNull()
    expect(data).toBeUndefined()
  })

  it("carries the backend's own message on a failure", async () => {
    const [error] = await readResponse(
      new Response(JSON.stringify({ error: "The last owner cannot go." }), {
        status: 409,
        statusText: "Conflict",
      })
    )

    expect(error).toEqual({
      reason: "Conflict",
      status: 409,
      message: "The last owner cannot go.",
    })
  })

  it("leaves the message out when the body has none to read", async () => {
    const [notJson] = await readResponse(
      new Response("<html>Bad Gateway</html>", { status: 502 })
    )
    const [notAString] = await readResponse(
      new Response(JSON.stringify({ error: { fieldErrors: {} } }), {
        status: 400,
      })
    )

    expect(notJson?.status).toBe(502)
    expect(notJson?.message).toBeUndefined()
    expect(notAString?.message).toBeUndefined()
  })
})
