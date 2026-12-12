import { prisma } from "@/lib/prisma";

import * as Sentry from "@sentry/node";
import { type Result, err, ok } from "@vmaas/shared/lib/error-handling";
import type { TenantSettings } from "@vmaas/shared/types/tenants";

/**
 * The organization-wide settings (`GET`/`PATCH /api/tenants/settings`).
 *
 * Kept out of `tenants.service.ts`, which is about membership, roles and
 * invitations, and follows the products slice: every failure is a named
 * `reason` the controller switches on exhaustively.
 */
export type TenantNotFoundError = { reason: "TENANT_NOT_FOUND"; message: string };
export type UnknownTenantSettingsError = { reason: "UNKNOWN_ERROR"; message: string };

/**
 * What `updateTenantSettingsService` answers. `republish` says the
 * queue-full policy changed, so the machines that follow it have to be
 * republished; the controller does that, as the slot and product controllers
 * do after a price edit.
 */
export type TenantSettingsUpdate = { settings: TenantSettings; republish: boolean };

const TENANT_NOT_FOUND: TenantNotFoundError = {
  reason: "TENANT_NOT_FOUND",
  message: "The organization does not exist.",
};

/** Every column `TenantSettings` holds, and nothing else of the tenant row. */
const SETTINGS_SELECT = { queueFullPolicy: true } as const;

function unknownError(action: string, cause: unknown): Result<UnknownTenantSettingsError, never> {
  Sentry.captureException(cause, { tags: { service: "tenant-settings", action } });
  console.error(`[tenant-settings.service] ${action} failed`, cause);

  return err({
    reason: "UNKNOWN_ERROR",
    message: `An unknown error occurred while ${action} the organization's settings.`,
  });
}

/**
 * Not found only for a tenant id that names no row: `requireTenant` has
 * already checked membership, but lets a superadmin through for any id.
 */
export async function getTenantSettingsService(
  tenantId: string,
): Promise<Result<TenantNotFoundError | UnknownTenantSettingsError, TenantSettings>> {
  try {
    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: SETTINGS_SELECT });
    if (!tenant) return err(TENANT_NOT_FOUND);

    return ok(tenant);
  } catch (error) {
    return unknownError("reading", error);
  }
}

/**
 * Saves the settings. `republish` is true only when the queue-full policy
 * changed: sending the value already saved publishes nothing.
 */
export async function updateTenantSettingsService(
  tenantId: string,
  data: TenantSettings,
): Promise<Result<TenantNotFoundError | UnknownTenantSettingsError, TenantSettingsUpdate>> {
  try {
    const before = await prisma.tenant.findUnique({ where: { id: tenantId }, select: SETTINGS_SELECT });
    if (!before) return err(TENANT_NOT_FOUND);

    const settings = await prisma.tenant.update({
      where: { id: tenantId },
      data: { queueFullPolicy: data.queueFullPolicy },
      select: SETTINGS_SELECT,
    });

    return ok({ settings, republish: before.queueFullPolicy !== settings.queueFullPolicy });
  } catch (error) {
    return unknownError("updating", error);
  }
}
