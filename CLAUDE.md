# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

SimasApp is a full-stack web application with a Vue.js frontend, Express backend, and PostgreSQL database.

## Commands

### Frontend (`/frontend`)
```bash
npm run dev        # Serveur de développement (port 5173)
npm run build      # Build TypeScript + Vite (vue-tsc -b && vite build)
npm run preview    # Prévisualiser le build de production
```

### Backend (`/backend`)
```bash
npm run dev        # Serveur avec hot-reload via ts-node-dev (port 3000)
npm run build      # Compiler TypeScript vers /dist
npm start          # Lancer le build compilé (node dist/index.js)
```

### Docker (tous les services)
```bash
docker-compose up --build      # Démarrer PostgreSQL + Backend + Frontend
docker-compose up db           # Démarrer uniquement PostgreSQL (port 5432)
docker-compose down            # Arrêter tous les services
```

### Base de données
Le schéma initial est dans `backend/src/config/init.sql`. Il est exécuté automatiquement par Docker au premier démarrage du conteneur PostgreSQL.

## Architecture

### Flux de données (Frontend → Backend → DB)

```
Vue Component → Pinia Store → Service (axios) → Express Route → Controller → pg Pool → PostgreSQL
```

### Backend

Le point d'entrée est `backend/src/index.ts` qui monte dans l'ordre : Helmet → CORS → Rate Limiter → JSON Parser → Routes → Error Handler.

Toutes les routes sont préfixées `/api`. Le pattern de chaque fonctionnalité suit :
- `routes/*.routes.ts` — définition des routes + validation `express-validator`
- `controllers/*.controller.ts` — logique métier + requêtes SQL directes via `pool` (pas d'ORM)
- `middleware/auth.middleware.ts` — `authenticate` (vérifie JWT) + `authorize(...roles)` (vérifie le rôle)

La réponse standard est `ApiResponse<T>` : `{ success, message, data?, errors? }`.

Pour protéger une route :
```typescript
router.get('/profil', authenticate, authorize('admin'), controller);
```

### Frontend

`main.ts` monte Pinia puis Vue Router avant le montage de l'app.

**Gestion de l'état auth** : `src/stores/auth.store.ts` (Pinia) persiste le JWT dans `localStorage`. L'intercepteur axios dans `src/services/api.ts` injecte automatiquement le header `Authorization: Bearer <token>` sur chaque requête et redirige vers `/login` sur un 401.

**Guards de navigation** : définis dans `src/router/index.ts` via les métadonnées de route :
- `meta: { requiresAuth: true }` → redirige vers `/login` si non authentifié
- `meta: { guest: true }` → redirige vers `/` si déjà authentifié

**Alias** : `@/` pointe vers `frontend/src/`.

### Variables d'environnement

Copier `backend/.env.example` vers `backend/.env`. Les variables clés :
- `JWT_SECRET` — doit être une chaîne longue et aléatoire en production
- `DB_HOST` — `localhost` en local, `db` dans Docker Compose
- `CORS_ORIGIN` — doit correspondre exactement à l'URL du frontend

### Sécurité

- Rate limiting global : 100 req/15 min sur `/api`
- Rate limiting auth : 10 req/15 min sur `/api/auth` (protection brute force)
- Taille des requêtes JSON limitée à 10kb
- Mots de passe hashés avec bcrypt (12 rounds par défaut)
