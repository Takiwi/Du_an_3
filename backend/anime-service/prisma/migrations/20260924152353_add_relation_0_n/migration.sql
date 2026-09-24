-- DropForeignKey
ALTER TABLE "Anime" DROP CONSTRAINT "Anime_franchiseId_fkey";

-- AlterTable
ALTER TABLE "Anime" ALTER COLUMN "franchiseId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Anime" ADD CONSTRAINT "Anime_franchiseId_fkey" FOREIGN KEY ("franchiseId") REFERENCES "Franchise"("id") ON DELETE SET NULL ON UPDATE CASCADE;
