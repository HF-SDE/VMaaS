import { z } from "zod/v4";

import { QUEUE_FULL_POLICIES } from "../types/queue-full-policy";

/**
 * One of `QUEUE_FULL_POLICIES`. The organization's value is always one of
 * them; a site or a machine takes it `.nullable()`, where `null` means "inherit"
 * (see the site and machine write schemas).
 */
export const queueFullPolicySchema = z.enum(QUEUE_FULL_POLICIES, {
  message: "queueFullPolicy must be keep_selling or stop_selling",
});
