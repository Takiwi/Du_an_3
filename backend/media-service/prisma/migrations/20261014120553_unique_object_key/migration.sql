/*
  Warnings:

  - A unique constraint covering the columns `[originalObjectKey]` on the table `MediaAsset` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_originalObjectKey_key" ON "MediaAsset"("originalObjectKey");
