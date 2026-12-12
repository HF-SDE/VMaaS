import type { PricePublishOutcome } from "./configuration";
import type { QueueFullPolicy } from "./queue-full-policy";

export type InviteResponses = "accepted" | "rejected";

/** `GET /api/tenants/settings`: the organization-wide settings. */
export interface TenantSettings {
  /** Never null: the organization is the last level a machine inherits from. */
  queueFullPolicy: QueueFullPolicy;
}

/**
 * `PATCH /api/tenants/settings`. `publish` has one outcome per machine whose
 * policy follows the organization's (no value of its own or of its site's),
 * and is empty when the value did not change.
 */
export interface UpdateTenantSettingsResponse extends TenantSettings {
  publish: PricePublishOutcome[];
}
