# CLAUDE.md

Ce fichier guide Claude Code lors du travail sur ce dépôt.

## Vue d'ensemble du projet

**SimasApp** est une plateforme d'assurance full-stack pour SIM Assurances CI :
- **Frontend** : Vue 3 + TypeScript + Tailwind CSS + Pinia + Vue Router
- **Backend** : Express 5 + TypeScript + Prisma ORM + PostgreSQL
- **Paiement** : Wave CI (checkout sessions + webhooks HMAC-SHA256)
- **Base de données** : PostgreSQL (Supabase en production, local en dev)

---

## Commandes

### Frontend (`/frontend`)
```bash
npm run dev        # Serveur de développement (port 5173)
npm run build      # Build TypeScript + Vite (vue-tsc -b && vite build)
npm run preview    # Prévisualiser le build de production
```

### Backend (`/backend`)
```bash
npm run dev                  # Serveur hot-reload via ts-node-dev (port 3000)
npm run build                # Compiler TypeScript vers /dist
npm start                    # Lancer le build compilé
npx prisma migrate deploy    # Appliquer les migrations en production
npx prisma migrate dev       # Créer + appliquer une migration en dev
npx prisma studio            # Interface visuelle de la base de données
node scripts/create-admin.js # Créer le compte super admin
```

### Docker
```bash
docker-compose up --build    # Démarrer tous les services
docker-compose up db         # Démarrer uniquement PostgreSQL (port 5432)
docker-compose down          # Arrêter tous les services
```

---

## Architecture

### Flux de données
```
Vue Component → Pinia Store → Service (axios) → Express Route → Controller → Prisma → PostgreSQL
```

### Backend

Point d'entrée : `backend/src/index.ts`
Ordre de montage : Helmet → CORS → Rate Limiter → Compression → JSON Parser (5 MB) → Routes → Error Handler

**Pattern par module** (`backend/src/modules/<module>/`) :
- `*.routes.ts` — définition des routes + validation
- `*.controller.ts` — logique métier via Prisma
- `middleware/auth.middleware.ts` — `authenticate` (JWT) + `requireClient` / `authorize(...roles)`

**Réponse standard** : `{ success, message, data?, errors? }`

**ORM** : Prisma (schéma dans `backend/prisma/schema.prisma`, migrations dans `backend/prisma/migrations/`)

**Mode serverless Vercel** : `backend/src/index.ts` ne lance pas `app.listen()` si `process.env.VERCEL` est défini. Le point d'entrée Vercel est `backend/api/index.ts`.

### Modules backend

| Module | Préfixe route | Rôles autorisés |
|---|---|---|
| `auth` | `/api/auth` | Public |
| `subscriptions` | `/api/subscriptions` | Public + Client |
| `client` | `/api/client` | Client authentifié |
| `admin` | `/api/admin` | Admin (tous rôles) |
| `gestionnaire` | `/api/gestionnaire` | GESTIONNAIRE_SINISTRES / GESTIONNAIRE_SANTE |
| `partenaire` | `/api/partenaire` | Partenaire santé |
| `health` | `/api/health` | Public |
| `products` | `/api/products` | Public |
| `notifications` | `/api/notifications` | Admin |

### Rôles utilisateurs

```typescript
// Admin
type AdminRole = 'SUPER_ADMIN' | 'ADMIN_COMPAGNIE' | 'GESTIONNAIRE_SINISTRES'
               | 'GESTIONNAIRE_COMMERCIAL' | 'GESTIONNAIRE_SANTE'

// Token JWT
type TokenType = 'client' | 'admin' | 'gestionnaire' | 'partenaire' | 'distributeur'
```

### Frontend

`main.ts` monte Pinia puis Vue Router.

**Auth** : `src/stores/auth.store.ts` persiste le JWT dans `localStorage`. L'intercepteur axios (`src/services/api.ts`) injecte `Authorization: Bearer <token>` et redirige vers `/` sur 401.

**Guards** :
- `meta: { requiresAuth: true }` → redirige si non authentifié
- `meta: { guest: true }` → redirige si déjà authentifié

**Alias** : `@/` → `frontend/src/`

**Mode hors-ligne** : `isOfflineError()` dans `api.ts` détecte les 502/503/504 et bascule sur les données locales du catalogue.

---

## Paiement Wave CI

**Flux production** :
1. Client soumet la souscription → `POST /api/subscriptions`
2. Backend crée une session Wave → `createCheckoutSession()` dans `wave.service.ts`
3. Frontend redirige vers `wave_launch_url`
4. Wave appelle `POST /api/subscriptions/wave-webhook` après paiement
5. Backend vérifie la signature HMAC et active la souscription
6. Client est redirigé vers `/souscription/confirmation?sub=<id>`
7. Frontend appelle `POST /api/subscriptions/:id/auto-login` pour récupérer le JWT

**⚠️ Aucun mode test** — Le mode test a été supprimé. Toute souscription passe par Wave CI.

---

## Variables d'environnement

Copier `backend/.env.example` vers `backend/.env`.

| Variable | Obligatoire | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | URL PostgreSQL (ex: `postgresql://user:pass@host:5432/db`) |
| `JWT_SECRET` | ✅ | Minimum 32 caractères |
| `CORS_ORIGIN` | ✅ | URL exacte du frontend (sans slash final) |
| `WAVE_API_KEY` | ✅ prod | Clé API Wave CI (`wave_ci_prod_xxx`) |
| `WAVE_HMAC_SECRET` | ✅ prod | Secret webhook Wave (`wave_ci_AKS_xxx`) |
| `API_URL` | ✅ prod | URL publique du backend |
| `FRONTEND_URL` | ✅ prod | URL publique du frontend |
| `NODE_ENV` | — | `development` / `production` |

---

## Base de données

- **Local** : PostgreSQL sur `localhost:5432`, base `simasapp`, user `postgres`
- **Production** : Supabase (`db.euyfzmeeaydumjfhymdd.supabase.co`)
- **Migrations** : `npx prisma migrate deploy` (ne jamais utiliser `migrate dev` en prod)
- **Seed admin** : `node backend/scripts/create-admin.js`

---

## Déploiement Vercel

Deux projets Vercel distincts depuis le même dépôt GitHub :

| Projet | Root Directory | Description |
|---|---|---|
| Frontend | `frontend/` | Vue SPA — `frontend/vercel.json` gère le routing SPA |
| Backend | `backend/` | Express serverless — `backend/vercel.json` + `backend/api/index.ts` |

**Variables Vercel Frontend** : `VITE_API_URL=https://backend.vercel.app/api`

**Variables Vercel Backend** : toutes les variables du tableau ci-dessus.

---

## Sécurité

- Rate limiting global : 100 req/15 min sur `/api`
- Rate limiting auth : 10 req/15 min sur `/api/auth`
- Rate limiting auto-login : 5 req/15 min
- JSON body limité à **5 MB** (signatures PNG en base64)
- Webhook Wave : body brut 50 KB, vérification HMAC-SHA256 à temps constant
- Mots de passe hashés avec bcrypt (12 rounds)
- JWT : 24h client, 8h admin
