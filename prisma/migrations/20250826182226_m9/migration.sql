/*
  Warnings:

  - The primary key for the `Chat` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `associatedFilePath` on the `Chat` table. All the data in the column will be lost.
  - The `id` column on the `Chat` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `UploadedDoc` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `filePath` on the `UploadedDoc` table. All the data in the column will be lost.
  - You are about to drop the column `time` on the `UploadedDoc` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[id]` on the table `Chat` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[uploadedDocId]` on the table `Chat` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[id]` on the table `UploadedDoc` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `uploadedDocId` to the `Chat` table without a default value. This is not possible if the table is not empty.
  - Added the required column `relatedFile` to the `UploadedDoc` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Chat" DROP CONSTRAINT "Chat_pkey",
DROP COLUMN "associatedFilePath",
ADD COLUMN     "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "uploadedDocId" INTEGER NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" SERIAL NOT NULL;

-- AlterTable
ALTER TABLE "public"."UploadedDoc" DROP CONSTRAINT "UploadedDoc_pkey",
DROP COLUMN "filePath",
DROP COLUMN "time",
ADD COLUMN     "relatedFile" TEXT NOT NULL,
ADD COLUMN     "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- CreateIndex
CREATE UNIQUE INDEX "Chat_id_key" ON "public"."Chat"("id");

-- CreateIndex
CREATE UNIQUE INDEX "Chat_uploadedDocId_key" ON "public"."Chat"("uploadedDocId");

-- CreateIndex
CREATE UNIQUE INDEX "UploadedDoc_id_key" ON "public"."UploadedDoc"("id");

-- AddForeignKey
ALTER TABLE "public"."Chat" ADD CONSTRAINT "Chat_uploadedDocId_fkey" FOREIGN KEY ("uploadedDocId") REFERENCES "public"."UploadedDoc"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
