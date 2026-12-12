/**
 * What a machine does when its queue of unsent sales is full.
 *
 * A machine keeps the sales it has not yet sent to the backend in a queue on
 * flash (room for about 240). The queue only fills when the machine has been
 * offline for a long time, and then the owner decides what matters more:
 *
 * - `keep_selling`: keep selling. The machine deletes the oldest unsent sale
 *   to make room, so that sale never reaches the backend.
 * - `stop_selling`: refuse new sales until queued sales have been sent. A
 *   customer who has already inserted money still gets the item.
 *
 * Mirrored from the `queue_full_policy` enum in `backend/prisma/schema.prisma`
 * for the same reason as SUBSCRIPTION_STATUSES in ./subscription: the frontend
 * needs the values, not only the type. The names are also the values the
 * firmware reads from the configuration payload's `settings.queueFullPolicy`,
 * so they must not be renamed on one side only.
 */
export const QUEUE_FULL_POLICIES = ["keep_selling", "stop_selling"] as const;

export type QueueFullPolicy = (typeof QUEUE_FULL_POLICIES)[number];

/** The organization's value until its owner picks one, and the column default. */
export const DEFAULT_QUEUE_FULL_POLICY: QueueFullPolicy = "keep_selling";

/**
 * Mixed into the site and machine detail reads beside the row's own
 * `queueFullPolicy` (`null` = inherit). The value the row would follow if it
 * had none of its own, so a form can say "Inherited: keep selling":
 *
 * - on a site, the organization's value;
 * - on a machine, its site's value, or the organization's when the site has none.
 */
export interface InheritedQueueFullPolicy {
  inheritedQueueFullPolicy: QueueFullPolicy;
}
