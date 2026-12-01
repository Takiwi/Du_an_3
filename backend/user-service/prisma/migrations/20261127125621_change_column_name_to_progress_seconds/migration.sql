/*
  Warnings:

  - You are about to drop the column `processSeconds` on the `WatchHistory` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `WatchHistory` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "WatchHistory" DROP COLUMN "processSeconds",
ADD COLUMN     "progressSeconds" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;
