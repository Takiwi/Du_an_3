/*
  Warnings:

  - The primary key for the `WatchHistory` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `WatchHistory` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "WatchHistory_userId_episodeId_key";

-- AlterTable
ALTER TABLE "WatchHistory" DROP CONSTRAINT "WatchHistory_pkey",
DROP COLUMN "id",
ADD CONSTRAINT "WatchHistory_pkey" PRIMARY KEY ("userId", "episodeId");
