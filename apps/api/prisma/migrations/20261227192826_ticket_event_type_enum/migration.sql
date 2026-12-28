/*
  Warnings:

  - Changed the type of `type` on the `ticket_events` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "TicketEventType" AS ENUM ('CREATED', 'ASSIGNED', 'STATUS_CHANGED', 'PRIORITY_CHANGED');

-- AlterTable
ALTER TABLE "ticket_events" DROP COLUMN "type",
ADD COLUMN     "type" "TicketEventType" NOT NULL;
