import { Suspense } from "react"

import Loader from "@/components/loader/loader"
import { RoleGate } from "@/components/role-gate"
import { requirePermission } from "@/lib/dal"
import { getTenantSettings } from "@/lib/data/tenant-settings"
import { hasPermission } from "@/lib/permissions"
import { PERMISSIONS } from "@vmaas/shared/types/permissions"

import { settingsErrorMessage } from "./messages"
import { QueueFullPolicyCard } from "./queue-full-policy-card"

const NO_READ_ACCESS = "You do not have access to the organization's settings."

/**
 * Reads the settings and decides whether the user may change them.
 *
 * The permission is re-checked here rather than trusted from the <RoleGate>
 * around it: the gate decides what to render, this is what guards the data.
 * `tenant:manage` only decides between the form and the read-only view; the
 * backend refuses the write on its own without it.
 */
async function SettingsLoader() {
  const session = await requirePermission(
    PERMISSIONS.TENANT_VIEW,
    NO_READ_ACCESS
  )
  const canManage = hasPermission(session, PERMISSIONS.TENANT_MANAGE)

  const [error, settings] = await getTenantSettings()

  if (error) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {settingsErrorMessage(error.status)}
      </p>
    )
  }

  return (
    <QueueFullPolicyCard
      policy={settings.queueFullPolicy}
      canManage={canManage}
    />
  )
}

/**
 * The organization's own settings: the values every site and machine follow
 * unless it has one of its own.
 *
 * The title is the static shell; the card depends on the session and on the
 * settings, so it streams in behind <Suspense>.
 */
export default function SettingsPage() {
  return (
    <div className="container mx-auto py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">
          Organization settings
        </h1>
        <p className="text-muted-foreground">
          Settings for every site and machine in the organization. A site or a
          machine can override them.
        </p>
      </div>
      <Suspense fallback={<Loader text="Loading settings..." />}>
        <RoleGate perms={[PERMISSIONS.TENANT_VIEW]} reason={NO_READ_ACCESS}>
          <SettingsLoader />
        </RoleGate>
      </Suspense>
    </div>
  )
}
