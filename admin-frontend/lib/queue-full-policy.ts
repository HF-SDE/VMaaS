import type { QueueFullPolicy } from "@vmaas/shared/types/queue-full-policy"

/**
 * The wording for "when the sales queue is full", in one place so the
 * organization page, the site and machine forms and their detail pages cannot
 * drift apart. The setting itself is described in
 * `@vmaas/shared/types/queue-full-policy`.
 */

/** What the setting is called wherever it appears. */
export const QUEUE_FULL_POLICY_TITLE = "When the sales queue is full"

/** When the setting matters at all, shown beside every control for it. */
export const QUEUE_FULL_POLICY_APPLIES =
  "The queue only fills after about 240 sales without a connection."

export const QUEUE_FULL_POLICY_LABEL: Record<QueueFullPolicy, string> = {
  keep_selling: "Keep selling",
  stop_selling: "Stop selling",
}

export const QUEUE_FULL_POLICY_HELP: Record<QueueFullPolicy, string> = {
  keep_selling:
    "The machine keeps selling and deletes the oldest unsent sale to make " +
    "room. That sale never reaches VMaaS.",
  stop_selling:
    "The machine shows OUT OF SERVICE until it has sent its queued sales. A " +
    "customer who has already put money in still gets the item.",
}

/**
 * The select's value for "no value of its own". Base UI reads a `null` value
 * as nothing picked and shows the placeholder, so inheriting needs a value of
 * its own on the select; the forms and the API only ever see `null`.
 */
export const INHERIT = "inherit"

export type QueueFullPolicyChoice = QueueFullPolicy | typeof INHERIT

/** A stored value as the select's value: `null` is the inherit option. */
export function policyToChoice(
  policy: QueueFullPolicy | null
): QueueFullPolicyChoice {
  return policy ?? INHERIT
}

/** The select's value as what is stored and sent: inherit is `null`. */
export function choiceToPolicy(
  choice: QueueFullPolicyChoice
): QueueFullPolicy | null {
  return choice === INHERIT ? null : choice
}

/** The level a site or machine with no value of its own follows. A site
 *  always follows the organization; a machine follows its site, or the
 *  organization when it stands at none. */
export type InheritSource = "site" | "organization"

/**
 * The inherit option's text, e.g. "Use site setting (Keep selling)".
 *
 * @param inherited What following that level means right now, or `null` when
 *        it is not known (the organization's value could not be read, or the
 *        machine was just moved to a site whose value this form has not
 *        seen); the option then names the level alone.
 */
export function inheritOptionLabel(
  source: InheritSource,
  inherited: QueueFullPolicy | null
): string {
  const base =
    source === "site" ? "Use site setting" : "Use organization setting"

  return inherited ? `${base} (${QUEUE_FULL_POLICY_LABEL[inherited]})` : base
}

/**
 * Where a site's or machine's effective value comes from, for its detail
 * page: its own value, or the level it inherits from.
 */
export function policySourceText(
  own: QueueFullPolicy | null,
  level: "site" | "machine",
  inheritsFrom: InheritSource
): string {
  if (own !== null) return `Set on this ${level}`

  return inheritsFrom === "site"
    ? "Follows the site setting"
    : "Follows the organization setting"
}
