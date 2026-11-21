/*
  Warnings:

  - You are about to alter the column `score` on the `AnimeRating` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(12,6)`.
  - Added the required column `weightedScore` to the `AnimeRating` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AnimeRating" ADD COLUMN     "weightedScore" DECIMAL(12,6) NOT NULL,
ALTER COLUMN "score" SET DATA TYPE DECIMAL(12,6);
