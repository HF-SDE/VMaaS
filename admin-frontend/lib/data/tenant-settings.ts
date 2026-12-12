import "server-only"
import { fetchData } from "./data-fetch"
import type { HttpError, Result } from "@vmaas/shared/lib/error-handling"
import type { TenantSettings } from "@vmaas/shared/types/tenants"

/**
 * The active tenant's organization-wide settings.
 *
 * Tenant scope rides on the session's activeTenantId; the backend re-checks
 * TENANT_VIEW, which every tenant role holds, so there is nothing to pass and
 * nothing to trust from a caller.
 */
export async function getTenantSettings(): Promise<
  Result<HttpError, TenantSettings>
> {
  return fetchData<TenantSettings>("/api/tenants/settings")
}
