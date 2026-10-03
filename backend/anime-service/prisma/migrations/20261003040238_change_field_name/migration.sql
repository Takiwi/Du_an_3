/*
  Warnings:

  - You are about to drop the column `order` on the `Episode` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[animeId,number]` on the table `Episode` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `number` to the `Episode` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Episode_animeId_order_key";

-- AlterTable
ALTER TABLE "Episode" DROP COLUMN "order",
ADD COLUMN     "number" DECIMAL(65,30) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Episode_animeId_number_key" ON "Episode"("animeId", "number");
