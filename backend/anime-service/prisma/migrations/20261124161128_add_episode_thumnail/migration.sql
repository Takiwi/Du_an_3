/*
  Warnings:

  - A unique constraint covering the columns `[thumbnail]` on the table `Episode` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Episode" ADD COLUMN     "thumbnail" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Episode_thumbnail_key" ON "Episode"("thumbnail");
