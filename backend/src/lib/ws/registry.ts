import type { WsServerMessage } from "@vmaas/shared/schemas";
import { PERMISSIONS, type PermissionKey } from "@vmaas/shared/types";
import type { WebSocket } from "ws";

/**
 * Events only a user holding a permission may receive, mirroring the HTTP side:
 * the alerts endpoints require `alert:read`, so the live alert feed does too.
 * Any other event goes to every socket of the tenant.
 */
const REQUIRED_PERMISSION: Partial<Record<WsServerMessage["type"], PermissionKey>> = {
  "alert.created": PERMISSIONS.ALERT_READ,
};

/**
 * Open sockets grouped by the tenant they were authorised for, so a broadcast
 * can never reach a socket belonging to another tenant. Membership is decided
 * once during the upgrade handshake (see server.ts) and never re-read from the
 * frame, which is what keeps tenant isolation a property of the connection
 * rather than of each message. Each socket keeps the permissions its user held
 * in that tenant at the handshake, read the same way.
 */
const socketsByTenant = new Map<string, Map<WebSocket, ReadonlySet<PermissionKey>>>();

export function register(tenantId: string, socket: WebSocket, permissions: ReadonlySet<PermissionKey>) {
  let sockets = socketsByTenant.get(tenantId);
  if (!sockets) {
    sockets = new Map();
    socketsByTenant.set(tenantId, sockets);
  }
  sockets.set(socket, permissions);
}

export function unregister(tenantId: string, socket: WebSocket) {
  const sockets = socketsByTenant.get(tenantId);
  if (!sockets) return;

  sockets.delete(socket);
  if (sockets.size === 0) socketsByTenant.delete(tenantId);
}

export function send(socket: WebSocket, message: WsServerMessage) {
  if (socket.readyState !== socket.OPEN) return;
  socket.send(JSON.stringify(message));
}

/**
 * Pushes a message to every open socket of one tenant whose user may see it.
 * Safe to call when nobody is connected.
 */
export function broadcast(tenantId: string, message: WsServerMessage) {
  const sockets = socketsByTenant.get(tenantId);
  if (!sockets) return;

  const required = REQUIRED_PERMISSION[message.type];
  const payload = JSON.stringify(message);
  for (const [socket, permissions] of sockets) {
    if (required && !permissions.has(required)) continue;
    if (socket.readyState === socket.OPEN) socket.send(payload);
  }
}

/** Number of open sockets for a tenant, or for every tenant when none is given. Used by tests. */
export function connectionCount(tenantId?: string): number {
  if (tenantId !== undefined) return socketsByTenant.get(tenantId)?.size ?? 0;

  let total = 0;
  for (const sockets of socketsByTenant.values()) total += sockets.size;
  return total;
}
