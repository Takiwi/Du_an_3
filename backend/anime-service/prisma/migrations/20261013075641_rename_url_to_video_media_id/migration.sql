/*
  Warnings:

  - You are about to drop the column `url` on the `Episode` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Episode" DROP COLUMN "url",
ADD COLUMN     "videoMediaId" TEXT;
