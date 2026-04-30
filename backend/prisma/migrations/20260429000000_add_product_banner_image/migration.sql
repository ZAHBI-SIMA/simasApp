-- AlterTable: ajout de la colonne bannerImage sur les produits
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "bannerImage" TEXT;
