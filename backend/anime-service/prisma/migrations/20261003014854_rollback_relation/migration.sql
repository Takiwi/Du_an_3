/*
  Warnings:

  - Made the column `animeId` on table `Episode` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Episode" ALTER COLUMN "animeId" SET NOT NULL;
