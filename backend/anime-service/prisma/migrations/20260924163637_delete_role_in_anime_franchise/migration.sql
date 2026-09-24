/*
  Warnings:

  - You are about to drop the column `role` on the `AnimeFranchise` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AnimeFranchise" DROP COLUMN "role";

-- DropEnum
DROP TYPE "FranchiseAnimeRole";
