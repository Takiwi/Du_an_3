/*
  Warnings:

  - Added the required column `duration` to the `EpisodeSnapshot` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "EpisodeSnapshot" ADD COLUMN     "duration" TIMESTAMP(3) NOT NULL;
