/*
  Warnings:

  - You are about to drop the column `rating` on the `Anime` table. All the data in the column will be lost.
  - You are about to drop the column `weightedScore` on the `AnimeRating` table. All the data in the column will be lost.
  - You are about to alter the column `score` on the `AnimeRating` table. The data in that column could be lost. The data in that column will be cast from `Decimal(12,6)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "Anime" DROP COLUMN "rating",
ADD COLUMN     "averageRating" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "ratingCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "weightedRating" DOUBLE PRECISION NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "AnimeRating" DROP COLUMN "weightedScore",
ALTER COLUMN "score" SET DATA TYPE INTEGER;
