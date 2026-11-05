/*
  Warnings:

  - A unique constraint covering the columns `[videoMediaId]` on the table `Episode` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Episode_videoMediaId_key" ON "Episode"("videoMediaId");
