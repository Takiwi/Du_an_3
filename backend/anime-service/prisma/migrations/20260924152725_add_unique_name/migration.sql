/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `Franchise` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Franchise_name_key" ON "Franchise"("name");
