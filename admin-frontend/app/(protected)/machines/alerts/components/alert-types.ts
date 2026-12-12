import {
  ALERT_TYPES,
  type AlertType,
  type MachineAlertRow,
} from "@vmaas/shared/types/machineAlert"

export { ALERT_TYPES, type AlertType }

export type Filters = {
  alertTypes: AlertType[]
  machineIds: string[]
  siteIds: string[]
  dateFrom: string | null
  dateTo: string | null
}

export const EMPTY_FILTERS: Filters = {
  alertTypes: [],
  machineIds: [],
  siteIds: [],
  dateFrom: null,
  dateTo: null,
}

export const alertTypeLabels: Record<AlertType, string> = {
  tamper: "Tamper",
  offline: "Offline",
  error: "Error",
}

export const alertTypeStyles: Record<AlertType, string> = {
  tamper: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  offline: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  error: "bg-red-500/10 text-red-600 dark:text-red-400",
}

export function activeFilterCount(filters: Filters): number {
  return (
    filters.alertTypes.length +
    filters.machineIds.length +
    filters.siteIds.length +
    (filters.dateFrom ? 1 : 0) +
    (filters.dateTo ? 1 : 0)
  )
}

/**
 * Whether the log as currently searched and filtered would list `alert`, for
 * an alert that arrives live rather than from the endpoint. Mirrors the
 * endpoint's `buildAlertWhere`: the search is a case-insensitive "contains" on
 * the message, machine and site, and the dates are whole UTC days.
 */
export function alertMatches(
  alert: MachineAlertRow,
  search: string,
  filters: Filters
): boolean {
  const { alertTypes, machineIds, siteIds, dateFrom, dateTo } = filters
  if (alertTypes.length > 0 && !alertTypes.includes(alert.type)) return false
  if (machineIds.length > 0 && !machineIds.includes(alert.machineId)) {
    return false
  }
  if (siteIds.length > 0 && !siteIds.includes(alert.siteId)) return false

  const day = alert.occurredAt.slice(0, 10)
  if (dateFrom && day < dateFrom) return false
  if (dateTo && day > dateTo) return false

  const query = search.trim().toLowerCase()
  if (!query) return true

  return [alert.message, alert.machineName, alert.siteName].some((text) =>
    text.toLowerCase().includes(query)
  )
}
