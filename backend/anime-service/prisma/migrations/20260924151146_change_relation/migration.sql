/*
  Warnings:

  - You are about to drop the `AnimeFranchise` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `franchiseId` to the `Anime` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "AnimeFranchise" DROP CONSTRAINT "AnimeFranchise_animeId_fkey";

-- DropForeignKey
ALTER TABLE "AnimeFranchise" DROP CONSTRAINT "AnimeFranchise_franchiseId_fkey";

-- AlterTable
ALTER TABLE "Anime" ADD COLUMN     "franchiseId" TEXT NOT NULL;

-- DropTable
DROP TABLE "AnimeFranchise";

-- DropEnum
DROP TYPE "FranchiseAnimeRole";

-- AddForeignKey
ALTER TABLE "Anime" ADD CONSTRAINT "Anime_franchiseId_fkey" FOREIGN KEY ("franchiseId") REFERENCES "Franchise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
