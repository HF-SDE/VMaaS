-- What a machine does when its queue of unsent sales is full: keep selling and
-- delete the oldest unsent sale, or stop selling until the queue is sent.
-- Published to the machine as settings.queueFullPolicy.
--
-- Three levels, nearest wins: machine, then site, then tenant. The tenant
-- column is NOT NULL with a default, so every existing and future tenant has a
-- value and nothing is backfilled; a site or machine column left NULL inherits.
-- keep_selling is the default, so a machine keeps selling unless its owner
-- chooses otherwise.

-- CreateEnum
CREATE TYPE "public"."queue_full_policy" AS ENUM ('keep_selling', 'stop_selling');

-- AlterTable
ALTER TABLE "public"."tenants"
  ADD COLUMN "queueFullPolicy" "public"."queue_full_policy" NOT NULL DEFAULT 'keep_selling';

-- AlterTable
ALTER TABLE "public"."sites" ADD COLUMN "queueFullPolicy" "public"."queue_full_policy";

-- AlterTable
ALTER TABLE "public"."machines" ADD COLUMN "queueFullPolicy" "public"."queue_full_policy";
