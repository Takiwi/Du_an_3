-- DropForeignKey
ALTER TABLE "AnimeCategories" DROP CONSTRAINT "AnimeCategories_animeId_fkey";

-- DropForeignKey
ALTER TABLE "AnimeCategories" DROP CONSTRAINT "AnimeCategories_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "AnimeRelation" DROP CONSTRAINT "AnimeRelation_fromAnimeId_fkey";

-- DropForeignKey
ALTER TABLE "AnimeRelation" DROP CONSTRAINT "AnimeRelation_toAnimeId_fkey";

-- AddForeignKey
ALTER TABLE "AnimeCategories" ADD CONSTRAINT "AnimeCategories_animeId_fkey" FOREIGN KEY ("animeId") REFERENCES "Anime"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimeCategories" ADD CONSTRAINT "AnimeCategories_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimeRelation" ADD CONSTRAINT "AnimeRelation_fromAnimeId_fkey" FOREIGN KEY ("fromAnimeId") REFERENCES "Anime"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimeRelation" ADD CONSTRAINT "AnimeRelation_toAnimeId_fkey" FOREIGN KEY ("toAnimeId") REFERENCES "Anime"("id") ON DELETE CASCADE ON UPDATE CASCADE;
