-- AlterEnum: Ajout du rôle gestionnaire santé (portail RelaxSanté)
ALTER TYPE "AdminRole" ADD VALUE IF NOT EXISTS 'GESTIONNAIRE_SANTE';
