-- CreateEnum
CREATE TYPE "Type" AS ENUM ('TV_SHOW', 'MOVIE', 'OVE', 'SPECIAL');

-- AlterTable
ALTER TABLE "Anime" ADD COLUMN     "type" "Type" NOT NULL DEFAULT 'MOVIE';
