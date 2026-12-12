import type { QueueFullPolicy } from "@vmaas/shared/types/queue-full-policy"

import { QueueFullPolicySummary } from "@/components/queue-full-policy-summary"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  QUEUE_FULL_POLICY_TITLE,
  policySourceText,
} from "@/lib/queue-full-policy"

/**
 * What the site's machines do when their sales queue is full, unless one has
 * a value of its own: the site's own value, or the organization's while it
 * has none. The label and its source only; the card is one of the narrow
 * ones, and the edit dialog is where the options are explained.
 */
export function QueueFullPolicyCard({
  own,
  inherited,
  className,
}: {
  /** The site's own value; `null` follows the organization. */
  own: QueueFullPolicy | null
  /** The organization's value. */
  inherited: QueueFullPolicy
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{QUEUE_FULL_POLICY_TITLE}</CardTitle>
      </CardHeader>
      <CardContent>
        <QueueFullPolicySummary
          policy={own ?? inherited}
          source={policySourceText(own, "site", "organization")}
          details={false}
        />
      </CardContent>
    </Card>
  )
}
