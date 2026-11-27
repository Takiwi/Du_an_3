/*
  Warnings:

  - Added the required column `episodeNumber` to the `EpisodeSnapshot` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EpisodeSnapshot" ADD COLUMN     "episodeNumber" DECIMAL(65,30) NOT NULL;
