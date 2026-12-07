-- DropForeignKey
ALTER TABLE "Bookmark" DROP CONSTRAINT "Bookmark_animeId_fkey";

-- AddForeignKey
ALTER TABLE "Bookmark" ADD CONSTRAINT "Bookmark_animeId_fkey" FOREIGN KEY ("animeId") REFERENCES "AnimeSnapshot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
