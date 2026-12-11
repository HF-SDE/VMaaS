import "server-only"
import { fetchData } from "./data-fetch"

/** Hand-written rather than Prisma's row: this one is read over the wire, so the
 *  dates are strings. `site` is what `GET /api/machines` includes — a machine
 *  always stands at one. */
export type Machine = {
  id: string
  tenantId: string
  name: string
  siteId: string
  site: { id: string; name: string; city: string | null }
  status: "never_seen" | "online" | "offline" | "error"
  createdAt: string
}

/** Tenant scope rides on the session's activeTenantId; the backend re-checks
 *  membership and MACHINE_READ, so there is nothing to pass and nothing to trust
 *  from a caller. */
export async function getMachines(): Promise<Machine[]> {
  const [error, machines] = await fetchData<Machine[]>("/api/machines")
  if (error) {
    throw error
  }
  return machines
}
