/*
  Warnings:

  - You are about to drop the column `targetId` on the `Bookmark` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,animeId]` on the table `Bookmark` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `animeId` to the `Bookmark` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Bookmark_userId_targetId_key";

-- AlterTable
ALTER TABLE "Bookmark" DROP COLUMN "targetId",
ADD COLUMN     "animeId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "AnimeSnapshot" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "poster" TEXT,
    "updateAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnimeSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Bookmark_userId_animeId_key" ON "Bookmark"("userId", "animeId");

-- AddForeignKey
ALTER TABLE "Bookmark" ADD CONSTRAINT "Bookmark_animeId_fkey" FOREIGN KEY ("animeId") REFERENCES "AnimeSnapshot"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
