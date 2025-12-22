/*
  Warnings:

  - You are about to drop the column `uploadCount` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `uploadLimit` on the `User` table. All the data in the column will be lost.
  - Added the required column `messageCount` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `messageLimit` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `uploadFileCount` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `uploadFileLimit` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "uploadCount",
DROP COLUMN "uploadLimit",
ADD COLUMN     "messageCount" INTEGER NOT NULL,
ADD COLUMN     "messageLimit" INTEGER NOT NULL,
ADD COLUMN     "uploadFileCount" INTEGER NOT NULL,
ADD COLUMN     "uploadFileLimit" INTEGER NOT NULL;
