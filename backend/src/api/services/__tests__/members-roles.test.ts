import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  roleFindFirst,
  roleUpdate,
  roleDelete,
  userRoleFindUnique,
  userRoleCount,
  userRoleUpdateMany,
  userRoleDeleteMany,
  inviteCount,
  queryRaw,
} = vi.hoisted(() => ({
  roleFindFirst: vi.fn(),
  roleUpdate: vi.fn(),
  roleDelete: vi.fn(),
  userRoleFindUnique: vi.fn(),
  userRoleCount: vi.fn(),
  userRoleUpdateMany: vi.fn(),
  userRoleDeleteMany: vi.fn(),
  inviteCount: vi.fn(),
  queryRaw: vi.fn(),
}));

vi.mock("@/lib/prisma", () => {
  const prisma = {
    role: { findFirst: roleFindFirst, update: roleUpdate, delete: roleDelete },
    userRole: {
      findUnique: userRoleFindUnique,
      count: userRoleCount,
      updateMany: userRoleUpdateMany,
      deleteMany: userRoleDeleteMany,
    },
    tenantInvite: { count: inviteCount },
    $queryRaw: queryRaw,
    // The transaction client is the same mock, so a test sees every call.
    $transaction: (fn: (tx: unknown) => Promise<unknown>) => fn(prisma),
  };
  return { prisma };
});

vi.mock("@/lib/emails", () => ({ sendInvitationEmail: vi.fn(), invitationUrl: vi.fn() }));

import {
  deleteRoleService,
  removeMemberService,
  updateMemberRoleService,
  updateRoleService,
} from "@/api/services/tenants.service";

const TENANT = "11111111-1111-4111-8111-111111111111";
const USER = "u1";

const ROLES = {
  owner: { id: "role-owner", name: "owner", tenantId: TENANT },
  admin: { id: "role-admin", name: "admin", tenantId: TENANT },
};

beforeEach(() => {
  vi.clearAllMocks();
  // Looked up by name (a member's new role, the owner role) or by id (a role
  // being edited or deleted).
  roleFindFirst.mockImplementation(async ({ where }: { where: { name?: string; id?: string } }) => {
    return Object.values(ROLES).find((role) => role.name === where.name || role.id === where.id) ?? null;
  });
  userRoleFindUnique.mockResolvedValue(null);
  userRoleCount.mockResolvedValue(0);
  inviteCount.mockResolvedValue(0);
});

/** Makes `USER` an owner, alongside `others` more. */
function ownerAmong(others: number) {
  userRoleFindUnique.mockResolvedValue({ id: "ur1", userId: USER, roleId: ROLES.owner.id });
  userRoleCount.mockResolvedValue(others + 1);
}

describe("updateMemberRoleService", () => {
  it("changes the member's role", async () => {
    const result = await updateMemberRoleService(TENANT, USER, "admin");

    expect(result.ok).toBe(true);
    expect(userRoleUpdateMany).toHaveBeenCalledWith({
      where: { userId: USER, tenantId: TENANT },
      data: { roleId: ROLES.admin.id },
    });
  });

  // Billing belongs to the owner role, so a tenant without an owner could never
  // be billed again. Removal already refused this; a role change must too.
  it("refuses to demote the last owner", async () => {
    ownerAmong(0);

    const result = await updateMemberRoleService(TENANT, USER, "admin");

    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(userRoleUpdateMany).not.toHaveBeenCalled();
  });

  it("demotes an owner while another owner remains", async () => {
    ownerAmong(1);

    const result = await updateMemberRoleService(TENANT, USER, "admin");

    expect(result.ok).toBe(true);
    expect(userRoleUpdateMany).toHaveBeenCalled();
  });

  it("answers 400 for a role the tenant does not have", async () => {
    const result = await updateMemberRoleService(TENANT, USER, "ghost");

    expect(result).toMatchObject({ ok: false, status: 400 });
    expect(userRoleUpdateMany).not.toHaveBeenCalled();
  });
});

// Two owners demoting or removing each other at once must not both get through,
// so the owner role row is locked before the owners are counted.
describe("last-owner lock", () => {
  it("locks the owner role before counting owners", async () => {
    ownerAmong(1);

    await removeMemberService(TENANT, USER);

    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(queryRaw.mock.calls[0]?.slice(1)).toEqual([ROLES.owner.id]);
    expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(userRoleCount.mock.invocationCallOrder[0]!);
  });

  it("takes the lock for a role change too", async () => {
    ownerAmong(1);

    await updateMemberRoleService(TENANT, USER, "admin");

    expect(queryRaw).toHaveBeenCalledTimes(1);
    expect(queryRaw.mock.invocationCallOrder[0]).toBeLessThan(userRoleUpdateMany.mock.invocationCallOrder[0]!);
  });

  it("needs no lock to make someone an owner", async () => {
    const result = await updateMemberRoleService(TENANT, USER, "owner");

    expect(result.ok).toBe(true);
    expect(queryRaw).not.toHaveBeenCalled();
    expect(userRoleUpdateMany).toHaveBeenCalledWith({
      where: { userId: USER, tenantId: TENANT },
      data: { roleId: ROLES.owner.id },
    });
  });
});

describe("removeMemberService", () => {
  it("refuses to remove the last owner", async () => {
    ownerAmong(0);

    const result = await removeMemberService(TENANT, USER);

    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(userRoleDeleteMany).not.toHaveBeenCalled();
  });

  it("removes an owner while another owner remains", async () => {
    ownerAmong(1);

    const result = await removeMemberService(TENANT, USER);

    expect(result.ok).toBe(true);
    expect(userRoleDeleteMany).toHaveBeenCalledWith({ where: { userId: USER, tenantId: TENANT } });
  });
});

describe("updateRoleService", () => {
  it("refuses to edit the owner role", async () => {
    const result = await updateRoleService(TENANT, ROLES.owner.id, { name: "boss" });

    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(roleUpdate).not.toHaveBeenCalled();
  });
});

describe("deleteRoleService", () => {
  it("deletes a role nobody uses", async () => {
    const result = await deleteRoleService(TENANT, ROLES.admin.id);

    expect(result.ok).toBe(true);
    expect(roleDelete).toHaveBeenCalledWith({ where: { id: ROLES.admin.id } });
  });

  it("refuses to delete the owner role", async () => {
    const result = await deleteRoleService(TENANT, ROLES.owner.id);

    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(roleDelete).not.toHaveBeenCalled();
  });

  it("refuses to delete a role members still have", async () => {
    userRoleCount.mockResolvedValue(2);

    const result = await deleteRoleService(TENANT, ROLES.admin.id);

    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(roleDelete).not.toHaveBeenCalled();
  });

  // The database cascades a deleted role to its invitations, which would leave
  // the invited person holding a link that no longer works.
  it("refuses to delete a role that pending invitations use", async () => {
    inviteCount.mockResolvedValue(1);

    const result = await deleteRoleService(TENANT, ROLES.admin.id);

    expect(result).toMatchObject({ ok: false, status: 409, error: expect.stringContaining("pending invitations") });
    expect(inviteCount).toHaveBeenCalledWith({
      where: { roleId: ROLES.admin.id, status: "pending", expiresAt: { gt: expect.any(Date) } },
    });
    expect(roleDelete).not.toHaveBeenCalled();
  });
});
