import { z } from "zod/v4";

import { queueFullPolicySchema } from "./queue-full-policy";

/**
 * `PATCH /api/tenants/settings`. Request-shaped so it runs through
 * `validate()`. `queueFullPolicy` is required and never `null`: the
 * organization is the level sites and machines inherit from, so it always has
 * a value of its own.
 */
export const updateTenantSettingsSchema = z.object({
  body: z.object({
    queueFullPolicy: queueFullPolicySchema,
  }),
});

/** Trimmed, so a name of only spaces is refused here, where the form can say
 *  so, rather than by the API. */
export const createTenantSchema = z.object({
  name: z.string().trim().min(1, "Organization name is required"),
});

/**
 * A bare body schema — the invite route has no `validate()` middleware, so the
 * controller parses `req.body` with this, and the invite form reuses it as its
 * own validator. The email is checked here rather than only on the server so a
 * typo is caught before it becomes a "no user with that email" round trip.
 */
export const inviteMemberSchema = z.object({
  email: z.email("Enter a valid email address"),
  role: z.string().min(1, "Select a role"),
});

/** Keyed on the invitation's id, which is what the emailed link carries. The id
 *  alone grants nothing — accepting re-checks that the signed-in user's address
 *  is the invited one. */
export const respondToInviteSchema = z.object({
  params: z.object({ inviteId: z.uuid("Invalid invitation") }),
  body: z.object({ status: z.enum(["accepted", "rejected"], "Status must be either 'accepted' or 'rejected'") }),
});

export const getInviteSchema = z.object({
  params: z.object({ inviteId: z.uuid("Invalid invitation") }),
});

export const createRoleSchema = z.object({
  name: z.string().trim().toLowerCase().min(1, "Name is required"),
  permissions: z.array(z.string()).optional().default([]),
});

export const updateRoleSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  permissions: z.array(z.string()).optional(),
});

export const updateMemberRoleSchema = z.object({
  params: z.object({ userId: z.string() }),
  body: z.object({ roleName: z.string() }),
});

/**
 * Parsed straight off `req.query` in the controller rather than through
 * `validate()`: every field stays optional so a bare `/members/paginated` is a
 * valid request, and the service is what clamps and whitelists the values it
 * gets. `getProductsPageSchema` used to work this way too and has since moved
 * to `validate()` — follow it when this one is touched, so a malformed query is
 * a 400 from the middleware rather than a throw out of the controller.
 */
export const getMembersPageSchema = z.object({
  page: z.coerce.number().optional(),
  pageSize: z.coerce.number().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
  search: z.string().optional(),
});
