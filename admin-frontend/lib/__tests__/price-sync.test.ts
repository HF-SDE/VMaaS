import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const toast = vi.hoisted(() => ({
  loading: vi.fn(),
  success: vi.fn(),
  error: vi.fn(),
  warning: vi.fn(),
}))
vi.mock("sonner", () => ({ toast }))

import {
  PRICE_SYNC_TIMEOUT_MS,
  handleConfigurationResult,
  priceSyncNotices,
  trackPriceSync,
} from "@/lib/price-sync"
import type { PricePublishOutcome } from "@vmaas/shared/types/configuration"

const outcome = (over: Partial<PricePublishOutcome>): PricePublishOutcome => ({
  machineId: "m-1",
  machineName: "Lobby",
  status: "sent",
  commandId: "cfg-1",
  ...over,
})

describe("priceSyncNotices", () => {
  it("warns once about an offline machine", () => {
    expect(priceSyncNotices([outcome({ status: "offline" })])).toEqual([
      {
        kind: "warning",
        message:
          "Lobby is offline. It will be updated the next time it comes online.",
      },
    ])
  })

  it("groups several offline machines into one warning", () => {
    const notices = priceSyncNotices([
      outcome({ machineId: "a", status: "offline" }),
      outcome({ machineId: "b", status: "offline" }),
    ])
    expect(notices).toEqual([
      {
        kind: "warning",
        message:
          "2 machines are offline. They will be updated the next time they come online.",
      },
    ])
  })

  it("shows a loading notice per machine the price was sent to", () => {
    expect(priceSyncNotices([outcome({})])).toEqual([
      {
        kind: "loading",
        message: "Sending the update to Lobby…",
        commandId: "cfg-1",
        machineName: "Lobby",
      },
    ])
  })

  it("says nothing for unchanged or never-published machines", () => {
    expect(
      priceSyncNotices([
        outcome({ status: "unchanged", commandId: null }),
        outcome({ status: "not_published", commandId: null }),
      ])
    ).toEqual([])
  })
})

describe("trackPriceSync", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    Object.values(toast).forEach((fn) => fn.mockReset())
  })
  afterEach(() => vi.useRealTimers())

  it("turns the loading toast green when the machine applies the price", () => {
    trackPriceSync([outcome({})])
    expect(toast.loading).toHaveBeenCalledWith("Sending the update to Lobby…", {
      id: "cfg-1",
    })

    handleConfigurationResult({
      commandId: "cfg-1",
      machineId: "m-1",
      status: "completed",
      detail: null,
    })

    expect(toast.success).toHaveBeenCalledWith("The update is live on Lobby.", {
      id: "cfg-1",
    })
    vi.advanceTimersByTime(PRICE_SYNC_TIMEOUT_MS)
    expect(toast.error).not.toHaveBeenCalled()
  })

  it("turns it red when the machine reports a failure", () => {
    trackPriceSync([outcome({})])
    handleConfigurationResult({
      commandId: "cfg-1",
      machineId: "m-1",
      status: "failed",
      detail: "x",
    })

    expect(toast.error).toHaveBeenCalledWith(
      "The update did not reach Lobby. See Alerts.",
      { id: "cfg-1" }
    )
  })

  // A busy machine finishes the sale first, and the firmware allows that up to
  // 120 s (Main-Controller `wiring_result_timeout_ms`).
  it("is still waiting after the firmware's 120 s for a busy machine", () => {
    trackPriceSync([outcome({})])
    vi.advanceTimersByTime(120_000)

    expect(toast.error).not.toHaveBeenCalled()
  })

  it("turns it red when the machine does not answer in time", () => {
    trackPriceSync([outcome({})])
    vi.advanceTimersByTime(PRICE_SYNC_TIMEOUT_MS)

    expect(toast.error).toHaveBeenCalledWith(
      "The update did not reach Lobby. See Alerts.",
      { id: "cfg-1" }
    )
    // A late answer after the timeout changes nothing.
    handleConfigurationResult({
      commandId: "cfg-1",
      machineId: "m-1",
      status: "completed",
      detail: null,
    })
    expect(toast.success).not.toHaveBeenCalled()
  })

  it("ignores results for commands it is not tracking", () => {
    handleConfigurationResult({
      commandId: "cfg-other",
      machineId: "m-1",
      status: "completed",
      detail: null,
    })
    expect(toast.success).not.toHaveBeenCalled()
  })

  // A save that changed nothing a machine runs (a site's address, a setting
  // set to the value it already had) answers `publish: []`; the form's own
  // "saved" toast is all the user should see.
  it("shows nothing when nothing needed sending", () => {
    trackPriceSync([])
    trackPriceSync(undefined)
    Object.values(toast).forEach((fn) => expect(fn).not.toHaveBeenCalled())
  })

  it("shows the offline warning as a warning toast", () => {
    trackPriceSync([outcome({ status: "offline" })])
    expect(toast.warning).toHaveBeenCalledWith(
      "Lobby is offline. It will be updated the next time it comes online."
    )
  })
})
