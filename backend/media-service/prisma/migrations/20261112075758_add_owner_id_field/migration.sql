/*
  Warnings:

  - A unique constraint covering the columns `[ownerId]` on the table `MediaAsset` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ownerId` to the `MediaAsset` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "STATUS" ADD VALUE 'DELETING';

-- AlterTable
ALTER TABLE "MediaAsset" ADD COLUMN     "ownerId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "MediaAsset_ownerId_key" ON "MediaAsset"("ownerId");
