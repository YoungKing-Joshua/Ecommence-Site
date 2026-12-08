-- AlterTable
ALTER TABLE "ContactMessage" ADD COLUMN     "phone" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "productId" INTEGER,
ADD COLUMN     "productName" TEXT NOT NULL DEFAULT '';

