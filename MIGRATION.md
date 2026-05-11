# Migration vers une nouvelle base PostgreSQL

Ce document décrit la procédure complète pour basculer SimasApp d'une base PostgreSQL vers une autre **sans perte de données**, et le comportement du frontend en mode déconnecté.

## Vue d'ensemble

Le projet est conçu pour rester totalement fonctionnel même quand le backend ou la base de données est indisponible :

- Le **frontend** dispose d'un catalogue local complet (`frontend/src/data/catalog.seed.ts`) miroir du seed backend. Il affiche tous les produits, formules, pathologies, et déroule l'évaluation santé sans appel API.
- Les **soumissions saisies hors-ligne** (souscriptions, etc.) sont stockées dans une file `localStorage` (`frontend/src/services/offlineQueue.ts`) et automatiquement rejouées vers le backend au retour de connexion.
- La **bascule de DB** se fait par simple changement de `DATABASE_URL` dans `backend/.env`. Tout le code applicatif (controllers, services, routes) reste inchangé : Prisma écrit dans la nouvelle DB.

## Procédure de migration

### 1. Exporter les données de l'ancienne DB

```bash
cd backend
npm run db:export                 # Crée dump.json à la racine du backend
# ou
npm run db:export -- ./mydump.json
```

Le dump est un JSON ordonné topologiquement (Product → Formula → Client → Subscription → …). Conservez-le en lieu sûr.

### 2. Préparer la nouvelle base

Pointer `DATABASE_URL` vers la nouvelle instance (Neon, Supabase, Railway, RDS, instance locale…) :

```env
# backend/.env
DATABASE_URL="postgresql://USER:PASS@HOST:5432/DBNAME"
```

Appliquer le schéma :

```bash
npx prisma migrate deploy
```

Cette commande crée toutes les tables et applique l'historique des migrations Prisma sans perte de données.

### 3. (Optionnel) Pré-remplir avec les références produits

Si la nouvelle DB est vierge et que vous ne migrez pas l'historique :

```bash
npm run prisma:seed
```

Le seed est idempotent (`upsert` partout) et installe :
- 6 produits (Individuel Accident, Décès, Secupro, Habitation, RelaxSanté, Voyage)
- toutes les formules associées
- la grille d'assurabilité santé (28 pathologies + 12 combinaisons)
- comptes admin /partenaire gestionnaire / partenaire distributeur

### 4. Importer le dump

```bash
npm run db:import                 # Lit dump.json
# ou
npm run db:import -- ./mydump.json
```

L'import est idempotent (`upsert` sur l'ID primaire) et préserve les IDs d'origine. Vous pouvez le rejouer en cas de coupure.

### 5. Redémarrer le backend

```bash
npm run dev
```

À partir de maintenant, **toutes les écritures** (souscriptions, sinistres, paiements, notifications, audit logs…) atterrissent dans la nouvelle DB.

### 6. Drainer la file offline du frontend

Les souscriptions saisies pendant la coupure (présentes dans le `localStorage` des navigateurs clients) seront rejouées automatiquement vers le backend dès qu'il répond. Aucune action utilisateur requise.

## Comportement en mode déconnecté

| Cas | Comportement |
|---|---|
| Backend KO, frontend chargé | Tous les produits/formules s'affichent (catalogue local) |
| Souscription pendant coupure | Mise en file `localStorage`, réponse simulée, rejeu automatique |
| Évaluation santé hors-ligne | Calcul local fidèle à la grille CIMA (combinaisons R01-R18) |
| Retour en ligne | File drainée à `online`, `visibilitychange`, et toutes les 30 s |

## Cohérence catalogue front / back

Le catalogue local est strictement un miroir. **Toute modification métier** (nouveau produit, formule, pathologie…) doit être propagée dans :

- `backend/src/config/seed.ts` (source canonique)
- `frontend/src/data/catalog.seed.ts` (miroir frontend)

L'API reste prioritaire dès qu'elle répond ; le seed local n'est utilisé qu'en fallback.

## Rollback

Pour revenir à l'ancienne DB :

1. Restaurer l'ancienne `DATABASE_URL` dans `backend/.env`.
2. Redémarrer le backend.
3. Aucun état stocké côté backend ne lie l'app à la nouvelle DB — la bascule est purement déclarative.
