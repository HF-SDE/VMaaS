import { prisma } from "@/lib/prisma";
import { broadcast } from "@/lib/ws/server";

import { updateTenantSettingsSchema } from "@vmaas/shared/schemas";
import type { UpdateTenantSettingsResponse } from "@vmaas/shared/types/tenants";
import { Request, Response } from "express";

import { watchSentPriceCommands } from "../services/configuration-sync.service";
import { publishSlotStateForTenantService } from "../services/configuration.service";
import { getTenantSettingsService, updateTenantSettingsService } from "../services/tenant-settings.service";

/**
 * The same shape as the sites and machines controllers: destructure the
 * service's `Result` tuple, switch on the failure's `reason`, and let the
 * `satisfies never` default arm keep the switch exhaustive. The tenant comes
 * from `requireTenant`, never from the body.
 */
export async function getTenantSettingsController(req: Request, res: Response) {
  const { tenantId } = req;

  const [error, settings] = await getTenantSettingsService(tenantId!);

  if (error) {
    const reason = error.reason;
    switch (reason) {
      case "TENANT_NOT_FOUND":
        return res.status(404).json({ error: "Organization not found" }).end();
      case "UNKNOWN_ERROR":
        return res.status(500).json({ error: "An unknown error occurred while loading the settings" }).end();
      default:
        throw new Error(`Unhandled error reason ${reason satisfies never}`);
    }
  }

  return res.status(200).json(settings).end();
}

/**
 * Saves the settings. When the queue-full policy changed, every machine that
 * follows the organization's policy (none of its own, none on its site) is
 * republished, and `publish` tells the admin which ones follow, as after a
 * slot or product price edit. The save has succeeded whatever the outcomes
 * say; `publish` is `[]` when the value did not change.
 */
export async function updateTenantSettingsController(req: Request, res: Response) {
  const { tenantId, session } = req;

  const { body } = updateTenantSettingsSchema.parse(req);

  const [error, result] = await updateTenantSettingsService(tenantId!, body);

  if (error) {
    const reason = error.reason;
    switch (reason) {
      case "TENANT_NOT_FOUND":
        return res.status(404).json({ error: "Organization not found" }).end();
      case "UNKNOWN_ERROR":
        return res.status(500).json({ error: "An unknown error occurred while updating the settings" }).end();
      default:
        throw new Error(`Unhandled error reason ${reason satisfies never}`);
    }
  }

  const publish = result.republish ? await publishSlotStateForTenantService(tenantId!, session!.user.id) : [];
  watchSentPriceCommands(prisma, broadcast, tenantId!, publish);

  const response: UpdateTenantSettingsResponse = { ...result.settings, publish };
  return res.status(200).json(response).end();
}
