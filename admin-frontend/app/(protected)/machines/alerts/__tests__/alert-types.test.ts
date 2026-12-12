import { describe, expect, it } from "vitest"

import type { MachineAlertRow } from "@vmaas/shared/types/machineAlert"

import { EMPTY_FILTERS, alertMatches } from "../components/alert-types"
import { alertsErrorMessage } from "../messages"

const alert: MachineAlertRow = {
  id: "a-1",
  type: "offline",
  machineId: "m-1",
  machineName: "Lobby",
  createdAt: "2026-03-10T08:00:01.000Z",
  occurredAt: "2026-03-10T08:00:00.000Z",
  resolvedAt: null,
  message: "Machine went offline (keepalive_timeout)",
  siteId: "s-1",
  siteName: "Head Office",
  contactPhone: null,
  contactEmail: null,
}

describe("alertMatches", () => {
  it("lists any alert when nothing is searched or filtered", () => {
    expect(alertMatches(alert, "", EMPTY_FILTERS)).toBe(true)
  })

  it("searches the message, machine and site without regard to case", () => {
    expect(alertMatches(alert, "KEEPALIVE", EMPTY_FILTERS)).toBe(true)
    expect(alertMatches(alert, "lobby", EMPTY_FILTERS)).toBe(true)
    expect(alertMatches(alert, " head office ", EMPTY_FILTERS)).toBe(true)
    expect(alertMatches(alert, "tamper", EMPTY_FILTERS)).toBe(false)
  })

  it("applies the type, machine and site filters", () => {
    const only = (over: Partial<typeof EMPTY_FILTERS>) => ({
      ...EMPTY_FILTERS,
      ...over,
    })

    expect(alertMatches(alert, "", only({ alertTypes: ["offline"] }))).toBe(
      true
    )
    expect(alertMatches(alert, "", only({ alertTypes: ["tamper"] }))).toBe(
      false
    )
    expect(alertMatches(alert, "", only({ machineIds: ["m-2"] }))).toBe(false)
    expect(alertMatches(alert, "", only({ siteIds: ["s-1"] }))).toBe(true)
    expect(alertMatches(alert, "", only({ siteIds: ["s-2"] }))).toBe(false)
  })

  it("treats both dates as whole UTC days", () => {
    const range = (dateFrom: string | null, dateTo: string | null) => ({
      ...EMPTY_FILTERS,
      dateFrom,
      dateTo,
    })

    expect(alertMatches(alert, "", range("2026-03-10", "2026-03-10"))).toBe(
      true
    )
    expect(alertMatches(alert, "", range("2026-03-11", null))).toBe(false)
    expect(alertMatches(alert, "", range(null, "2026-03-09"))).toBe(false)
  })
})

describe("alertsErrorMessage", () => {
  it("words a failed load instead of claiming nothing matched", () => {
    expect(alertsErrorMessage(403)).toBe("You do not have access to alerts.")
    expect(alertsErrorMessage(402)).toBe(
      "This organization does not have an active subscription."
    )
    expect(alertsErrorMessage(500)).toBe(
      "The alerts could not be loaded. Please try again."
    )
  })
})
