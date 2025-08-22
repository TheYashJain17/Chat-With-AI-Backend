-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "uploadedDocs" TEXT[],
ADD CONSTRAINT "User_pkey" PRIMARY KEY ("id");
