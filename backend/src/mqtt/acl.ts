import { type MachineIdentity, type TopicChannel, parseTopic } from "./topics";

/**
 * Deny by default. EMQX also runs with `no_match = deny`, so a topic this
 * function never reaches is refused by the broker anyway.
 *
 * The rule is the tenant boundary: the tenant and machine in the topic must
 * equal the ones on the machine behind the verified certificate. A tenant id
 * in the payload grants nothing.
 *
 * The site segment is not compared. A machine keeps the topic prefix it was
 * given at activation and never rebuilds it, so once moved to another site it
 * still uses the old site's id, and refusing that would have EMQX disconnect it
 * (`deny_action = disconnect`) on every reconnect. It costs nothing: a machine
 * id names exactly one machine, so tenant and machine already pin the topic to
 * this machine alone.
 */

export type MqttAction = "publish" | "subscribe";

/** Channels a machine reports on. */
const PUBLISH_CHANNELS: readonly TopicChannel[] = ["command-results"];

/** Channels a machine listens on. */
const SUBSCRIBE_CHANNELS: readonly TopicChannel[] = ["commands"];

export function authorizeTopic(machine: MachineIdentity, action: MqttAction, topic: string): boolean {
  const parsed = parseTopic(topic);
  if (!parsed) return false;

  if (parsed.tenantId !== machine.tenantId || parsed.machineId !== machine.id) return false;

  const allowed = action === "publish" ? PUBLISH_CHANNELS : SUBSCRIBE_CHANNELS;
  return allowed.includes(parsed.channel);
}
