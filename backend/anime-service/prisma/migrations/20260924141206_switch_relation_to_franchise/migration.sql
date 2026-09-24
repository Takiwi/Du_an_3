/*
  Warnings:

  - You are about to drop the column `type` on the `Anime` table. All the data in the column will be lost.
  - You are about to drop the `AnimeRelation` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "FranchiseAnimeRole" AS ENUM ('MAIN', 'SPIN_OFF', 'SIDE_STORY', 'MOVIE', 'SPECIAL', 'OVA');

-- DropForeignKey
ALTER TABLE "AnimeRelation" DROP CONSTRAINT "AnimeRelation_fromAnimeId_fkey";

-- DropForeignKey
ALTER TABLE "AnimeRelation" DROP CONSTRAINT "AnimeRelation_toAnimeId_fkey";

-- AlterTable
ALTER TABLE "Anime" DROP COLUMN "type";

-- DropTable
DROP TABLE "AnimeRelation";

-- DropEnum
DROP TYPE "RelationType";

-- DropEnum
DROP TYPE "Type";

-- CreateTable
CREATE TABLE "AnimeFranchise" (
    "animeId" TEXT NOT NULL,
    "franchiseId" TEXT NOT NULL,
    "role" "FranchiseAnimeRole" NOT NULL,

    CONSTRAINT "AnimeFranchise_pkey" PRIMARY KEY ("animeId","franchiseId")
);

-- CreateTable
CREATE TABLE "Franchise" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Franchise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AnimeFranchise_franchiseId_idx" ON "AnimeFranchise"("franchiseId");

-- AddForeignKey
ALTER TABLE "AnimeFranchise" ADD CONSTRAINT "AnimeFranchise_animeId_fkey" FOREIGN KEY ("animeId") REFERENCES "Anime"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimeFranchise" ADD CONSTRAINT "AnimeFranchise_franchiseId_fkey" FOREIGN KEY ("franchiseId") REFERENCES "Franchise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
