-- AlterTable
ALTER TABLE "Chat" ADD CONSTRAINT "Chat_pkey" PRIMARY KEY ("id");

-- DropIndex
DROP INDEX "public"."Chat_id_key";

-- CreateTable
CREATE TABLE "UploadedDocResult" (
    "eventId" TEXT NOT NULL,
    "uploadedDocumentId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" INTEGER NOT NULL,

    CONSTRAINT "UploadedDocResult_pkey" PRIMARY KEY ("eventId")
);

-- CreateIndex
CREATE UNIQUE INDEX "UploadedDocResult_uploadedDocumentId_key" ON "UploadedDocResult"("uploadedDocumentId");
