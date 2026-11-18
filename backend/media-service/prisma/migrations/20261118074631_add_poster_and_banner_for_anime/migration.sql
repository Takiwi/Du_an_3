-- DropIndex
DROP INDEX "MediaAsset_ownerId_key";

-- CreateIndex
CREATE INDEX "MediaAsset_ownerId_idx" ON "MediaAsset"("ownerId");
