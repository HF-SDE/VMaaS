import { describe, expect, it } from "vitest"

import { machineFormSchema } from "@vmaas/shared/schemas"
import { QUEUE_FULL_POLICIES } from "@vmaas/shared/types/queue-full-policy"

import {
  INHERIT,
  QUEUE_FULL_POLICY_HELP,
  QUEUE_FULL_POLICY_LABEL,
  choiceToPolicy,
  inheritOptionLabel,
  policySourceText,
  policyToChoice,
} from "@/lib/queue-full-policy"

describe("policyToChoice / choiceToPolicy", () => {
  // The API's "inherit" is `null`, which Base UI's select reads as nothing
  // picked; the select carries its own value for it, and only `null` may
  // ever reach a form or a request body.
  it("shows a stored null as the inherit option", () => {
    expect(policyToChoice(null)).toBe(INHERIT)
  })

  it("sends the inherit option as null", () => {
    expect(choiceToPolicy(INHERIT)).toBeNull()
  })

  it("passes every real value through unchanged, both ways", () => {
    for (const policy of QUEUE_FULL_POLICIES) {
      expect(policyToChoice(policy)).toBe(policy)
      expect(choiceToPolicy(policy)).toBe(policy)
    }
  })

  it("round-trips every stored value", () => {
    for (const policy of [...QUEUE_FULL_POLICIES, null]) {
      expect(choiceToPolicy(policyToChoice(policy))).toBe(policy)
    }
  })

  // The sentinel must never collide with a value the backend could store.
  it("uses an inherit value that is not a policy", () => {
    expect(QUEUE_FULL_POLICIES as readonly string[]).not.toContain(INHERIT)
  })
})

describe("labels", () => {
  it("has a label and a help text for every policy", () => {
    for (const policy of QUEUE_FULL_POLICIES) {
      expect(QUEUE_FULL_POLICY_LABEL[policy]).toBeTruthy()
      expect(QUEUE_FULL_POLICY_HELP[policy]).toBeTruthy()
    }
  })
})

describe("inheritOptionLabel", () => {
  it("names the level and the value it currently stands for", () => {
    expect(inheritOptionLabel("site", "stop_selling")).toBe(
      "Use site setting (Stop selling)"
    )
    expect(inheritOptionLabel("organization", "keep_selling")).toBe(
      "Use organization setting (Keep selling)"
    )
  })

  // An unknown value is left out rather than guessed: the organization's
  // value may not have loaded, or the machine was just moved to a site this
  // form has not read.
  it("names the level alone when the value is not known", () => {
    expect(inheritOptionLabel("site", null)).toBe("Use site setting")
    expect(inheritOptionLabel("organization", null)).toBe(
      "Use organization setting"
    )
  })
})

describe("policySourceText", () => {
  it("says the value is the row's own when it has one", () => {
    expect(policySourceText("stop_selling", "site", "organization")).toBe(
      "Set on this site"
    )
    expect(policySourceText("keep_selling", "machine", "site")).toBe(
      "Set on this machine"
    )
  })

  it("names the level a null follows", () => {
    expect(policySourceText(null, "site", "organization")).toBe(
      "Follows the organization setting"
    )
    expect(policySourceText(null, "machine", "site")).toBe(
      "Follows the site setting"
    )
    expect(policySourceText(null, "machine", "organization")).toBe(
      "Follows the organization setting"
    )
  })
})

describe("machineFormSchema, queueFullPolicy", () => {
  const base = {
    name: "Lobby",
    siteId: "3f0c2a9e-0000-4000-8000-000000000000",
  }

  it("accepts null, which is the use-the-site's-setting choice", () => {
    expect(
      machineFormSchema.safeParse({ ...base, queueFullPolicy: null }).success
    ).toBe(true)
  })

  it("accepts every policy", () => {
    for (const policy of QUEUE_FULL_POLICIES) {
      expect(
        machineFormSchema.safeParse({ ...base, queueFullPolicy: policy })
          .success
      ).toBe(true)
    }
  })

  // The select's own inherit value is mapped to null before it reaches the
  // form; if it ever leaked through, the schema is what stops it.
  it("rejects the select's inherit value and anything else", () => {
    expect(
      machineFormSchema.safeParse({ ...base, queueFullPolicy: INHERIT }).success
    ).toBe(false)
    expect(
      machineFormSchema.safeParse({ ...base, queueFullPolicy: "pause" }).success
    ).toBe(false)
  })
})
