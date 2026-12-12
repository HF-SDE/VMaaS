/**
 * The sort the products, sites and machines lists open on: newest first.
 *
 * Read by each list's server loader and by its client table. The server
 * renders page 1 and the table draws the column arrow and fetches every page
 * after it, so the two have to start from the same order — otherwise page 1
 * comes up oldest first under a "newest first" arrow and page 2 flips.
 *
 * A plain module rather than an export of the tables: those are "use client",
 * and a server component importing from one gets a client reference instead of
 * the value.
 */
export const DEFAULT_ORDER_BY = "createdAt"
export const DEFAULT_ORDER_DIR = "desc"
