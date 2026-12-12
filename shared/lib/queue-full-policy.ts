import { DEFAULT_QUEUE_FULL_POLICY, type QueueFullPolicy } from "../types/queue-full-policy";

type Level = QueueFullPolicy | null | undefined;

/**
 * The policy a machine follows when its queue of unsent sales is full: the
 * nearest level that has one, machine before site before organization.
 *
 * A site or machine with `null` inherits. The organization always has a value
 * in the database; the final fallback only covers a machine with no
 * organization yet (one that has not been claimed), which keeps selling.
 *
 * For the value a site or machine would inherit, leave its own level out:
 * `resolveQueueFullPolicy(null, site, tenant)` for a machine, and
 * `resolveQueueFullPolicy(null, null, tenant)` for a site.
 */
export function resolveQueueFullPolicy(machine: Level, site: Level, tenant: Level): QueueFullPolicy {
  return machine ?? site ?? tenant ?? DEFAULT_QUEUE_FULL_POLICY;
}
