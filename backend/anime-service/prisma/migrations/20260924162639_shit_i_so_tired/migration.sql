/*
  Warnings:

  - You are about to drop the column `franchiseId` on the `Anime` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "FranchiseAnimeRole" AS ENUM ('MAIN', 'SPIN_OFF', 'SIDE_STORY', 'MOVIE', 'SPECIAL', 'OVA');

-- DropForeignKey
ALTER TABLE "Anime" DROP CONSTRAINT "Anime_franchiseId_fkey";

-- DropIndex
DROP INDEX "Franchise_name_key";

-- AlterTable
ALTER TABLE "Anime" DROP COLUMN "franchiseId";

-- CreateTable
CREATE TABLE "AnimeFranchise" (
    "animeId" TEXT NOT NULL,
    "franchiseId" TEXT NOT NULL,
    "role" "FranchiseAnimeRole" NOT NULL,

    CONSTRAINT "AnimeFranchise_pkey" PRIMARY KEY ("animeId","franchiseId")
);

-- CreateIndex
CREATE INDEX "AnimeFranchise_franchiseId_idx" ON "AnimeFranchise"("franchiseId");

-- AddForeignKey
ALTER TABLE "AnimeFranchise" ADD CONSTRAINT "AnimeFranchise_animeId_fkey" FOREIGN KEY ("animeId") REFERENCES "Anime"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimeFranchise" ADD CONSTRAINT "AnimeFranchise_franchiseId_fkey" FOREIGN KEY ("franchiseId") REFERENCES "Franchise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
