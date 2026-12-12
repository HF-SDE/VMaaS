import type { QueueFullPolicy } from "@vmaas/shared/types/queue-full-policy"

import {
  QUEUE_FULL_POLICY_APPLIES,
  QUEUE_FULL_POLICY_HELP,
  QUEUE_FULL_POLICY_LABEL,
} from "@/lib/queue-full-policy"

/**
 * The value a site or machine follows, read-only, for its detail page and for
 * a user who may not change the organization's value.
 *
 * No directive: it holds no state, so a server component renders it as is.
 *
 * @param source Where the value comes from (see `policySourceText`), or
 *        nothing at the organization level, which has no other source.
 * @param details Adds what the value does and when it applies. Off on the
 *        site page's narrow card, where the label and source are the point.
 */
export function QueueFullPolicySummary({
  policy,
  source,
  details = true,
}: {
  policy: QueueFullPolicy
  source?: string
  details?: boolean
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-lg font-semibold">{QUEUE_FULL_POLICY_LABEL[policy]}</p>
      {source && <p className="text-muted-foreground">{source}</p>}
      {details && (
        <>
          <p className="mt-2">{QUEUE_FULL_POLICY_HELP[policy]}</p>
          <p className="text-muted-foreground">{QUEUE_FULL_POLICY_APPLIES}</p>
        </>
      )}
    </div>
  )
}
