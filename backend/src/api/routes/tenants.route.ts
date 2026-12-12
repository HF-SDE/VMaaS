import { requireAuth, requirePermission, requireTenant } from "@/api/middleware/auth";
import { requireSubscription } from "@/api/middleware/require-subscription";
import { validate } from "@/api/middleware/validate";
import { PERMISSIONS } from "@/lib/rbac";

import { updateTenantSettingsSchema } from "@vmaas/shared/schemas";
import { Router } from "express";

import { getTenantSettingsController, updateTenantSettingsController } from "../controllers/tenant-settings.controller";
import {
  createRoleController,
  createTenantController,
  deleteRoleController,
  getInviteController,
  getMembersController,
  getMembersPageController,
  getRolesController,
  getTenantsController,
  inviteMemberController,
  removeMemberController,
  respondToInviteController,
  updateMemberRoleController,
  updateRoleController,
} from "../controllers/tenants.controller";

export const tenantsRouter = Router();

tenantsRouter.use(requireAuth);

tenantsRouter.get("/", getTenantsController);
tenantsRouter.get("/members", requireTenant, requirePermission(PERMISSIONS.USER_VIEW), getMembersController);
// Must stay above "/members/:userId", which would otherwise match "paginated" as a user id.
tenantsRouter.get(
  "/members/paginated",
  requireTenant,
  requirePermission(PERMISSIONS.USER_VIEW),
  getMembersPageController,
);
tenantsRouter.get("/roles", requireTenant, requirePermission(PERMISSIONS.ROLE_VIEW), getRolesController);

// The organization's settings. Behind the paywall, unlike the membership
// routes here: a setting that changes what machines do is a machine feature,
// and the site and machine levels of the same setting are paywalled too.
// Reading takes `tenant:view` (every default role); changing it takes
// `tenant:manage` (the owner).
tenantsRouter.get(
  "/settings",
  requireTenant,
  requireSubscription,
  requirePermission(PERMISSIONS.TENANT_VIEW),
  getTenantSettingsController,
);
tenantsRouter.patch(
  "/settings",
  requireTenant,
  requireSubscription,
  requirePermission(PERMISSIONS.TENANT_MANAGE),
  validate(updateTenantSettingsSchema),
  updateTenantSettingsController,
);

// Invitation endpoints take `requireAuth` only — deliberately not
// `requireTenant`. The user reading or accepting an invitation is by definition
// not yet a member of the tenant it names, so membership cannot be the gate;
// the service checks that the invited address is the signed-in one instead.
tenantsRouter.get("/invites/:inviteId", getInviteController);
tenantsRouter.post("/invites/:inviteId/respond", respondToInviteController);

tenantsRouter.post("/", createTenantController);
tenantsRouter.post("/members", requireTenant, requirePermission(PERMISSIONS.USER_MANAGE), inviteMemberController);
tenantsRouter.post("/roles", requireTenant, requirePermission(PERMISSIONS.ROLE_MANAGE), createRoleController);

tenantsRouter.put(
  "/members/:userId/role",
  requireTenant,
  requirePermission(PERMISSIONS.USER_MANAGE),
  updateMemberRoleController,
);
tenantsRouter.patch("/roles/:roleId", requireTenant, requirePermission(PERMISSIONS.ROLE_MANAGE), updateRoleController);

tenantsRouter.delete(
  "/members/:userId",
  requireTenant,
  requirePermission(PERMISSIONS.USER_MANAGE),
  removeMemberController,
);
tenantsRouter.delete("/roles/:roleId", requireTenant, requirePermission(PERMISSIONS.ROLE_MANAGE), deleteRoleController);
