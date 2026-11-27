/*
  Warnings:

  - You are about to alter the column `processSeconds` on the `WatchHistory` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Integer`.
  - You are about to alter the column `durationSeconds` on the `WatchHistory` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Integer`.

*/
-- AlterTable
ALTER TABLE "WatchHistory" ALTER COLUMN "processSeconds" SET DATA TYPE INTEGER,
ALTER COLUMN "durationSeconds" SET DATA TYPE INTEGER;
