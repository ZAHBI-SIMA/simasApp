# Plan de Développement — SIMAS
**SIM Assurances Côte d'Ivoire** | CDC-APP-ASSUR-2026-001 | v1.0

---

## Stack Technique

| Couche | Techno | Notes |
|--------|--------|-------|
| Frontend Web | Vue.js 3 + Vite + Tailwind CSS | SPA avec vue-i18n (FR/EN) |
| Frontend Mobile | React Native (Phase 5) | iOS 14+ / Android 9+ |
| Backend API | Node.js + Express + Prisma | REST, Zod validation, Swagger |
| Base de données | PostgreSQL | Réplication asynchrone |
| Auth | JWT (24h clients / 8h admins) + OTP | httpOnly cookie refresh token |
| Paiement | Wave CI API | Callback webhook |
| Notifications | SMS Gateway + WhatsApp Business + SendGrid | |
| Fichiers | AWS S3 | CNI, certificats PDF, contrats |
| Infra | Cloud hybride + Nginx reverse proxy + CDN | GitHub Actions CI/CD |

---

## Architecture Backend

### Structure des dossiers

```
backend/src/
├── config/
│   ├── env.ts           # Validation vars d'env (fail fast)
│   ├── database.ts      # Prisma client
│   └── init.sql         # Schéma DB initial
├── modules/             # Organisation par domaine métier
│   ├── auth/
│   │   ├── auth.routes.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.validator.ts
│   ├── products/        # M01, M02 — Produits & Formules
│   ├── subscriptions/   # M03, M04 — Souscription & Éligibilité
│   ├── payments/        # M05 — Wave CI
│   ├── contracts/       # M06 — Création contrat + PDF
│   ├── client/          # M07 — Espace client
│   ├── claims/          # M08 — Sinistres
│   ├── admin/           # M09 — Back-office
│   └── notifications/   # SMS / WhatsApp / Email
├── middleware/
│   ├── auth.middleware.ts       # authenticate + authorize(roles)
│   ├── error.middleware.ts      # Handler global
│   ├── upload.middleware.ts     # Multer S3
│   └── rateLimit.middleware.ts
├── shared/
│   ├── response.ts      # ApiResponse<T> helper
│   ├── errors.ts        # AppError classes
│   ├── pdf.ts           # Génération PDF (PDFKit)
│   └── logger.ts        # Pino logger structuré
└── index.ts
```

### Schéma PostgreSQL (Prisma)

```prisma
// Rôles utilisateurs back-office
enum AdminRole {
  SUPER_ADMIN
  ADMIN_COMPAGNIE
  GESTIONNAIRE_SINISTRES
  GESTIONNAIRE_COMMERCIAL
}

// Statuts souscription
enum SubscriptionStatus {
  DRAFT              // Brouillon local
  PENDING_PAYMENT    // Éligible, en attente paiement
  NOT_ELIGIBLE       // Non éligible
  ACTIVE             // Contrat actif
  SUSPENDED
  EXPIRED
  CANCELLED
}

// Statuts sinistre
enum ClaimStatus {
  DECLARED
  UNDER_REVIEW
  MISSING_DOCUMENTS
  VALIDATED
  REJECTED
  COMPENSATED
}

model Product {
  id          String   @id @default(cuid())
  slug        String   @unique  // individuel-accident, deces, secupro, home
  name        String
  description String
  isActive    Boolean  @default(false)
  accentColor String   // orange, yellow, red, blue
  formulas    Formula[]
  createdAt   DateTime @default(now())
}

model Formula {
  id             String   @id @default(cuid())
  productId      String
  product        Product  @relation(fields: [productId], references: [id])
  name           String
  guarantees     Json     // Liste des garanties
  monthlyPremium Decimal
  annualPremium  Decimal
  isActive       Boolean  @default(true)
  isPrivate      Boolean  @default(false)  // Formule personnalisée
  privateToken   String?  @unique          // Token lien sécurisé
  tokenExpiresAt DateTime?
  version        Int      @default(1)      // Versioning obligatoire
  subscriptions  Subscription[]
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
}

model Client {
  id            String   @id @default(cuid())
  username      String   @unique
  phone         String   @unique
  cniNumber     String   @unique
  email         String?
  passwordHash  String
  mustChangePassword Boolean @default(true)
  cniFileUrl    String
  subscriptions Subscription[]
  claims        Claim[]
  createdAt     DateTime @default(now())
}

model Subscription {
  id              String             @id @default(cuid())
  formulaId       String
  formula         Formula            @relation(fields: [formulaId], references: [id])
  clientId        String?
  client          Client?            @relation(fields: [clientId], references: [id])
  status          SubscriptionStatus @default(DRAFT)
  // Données souscripteur
  subscriberName  String
  subscriberPhone String
  // Données assuré
  insuredName     String
  insuredPhone    String
  insuredBirthDate DateTime
  insuredCniNumber String
  activityType    String
  // Bénéficiaire
  beneficiaryName  String
  beneficiaryPhone String
  // Éligibilité
  isEligible      Boolean?
  eligibilityAge  Int?
  // Paiement Wave
  waveTransactionId String?
  waveStatus        String?
  paidAt            DateTime?
  // Contrat
  contractNumber    String?   @unique
  contractPdfUrl    String?
  startDate         DateTime?
  endDate           DateTime?
  // Audit
  createdAt         DateTime  @default(now())
  updatedAt         DateTime  @updatedAt
}

model Claim {
  id           String      @id @default(cuid())
  claimNumber  String      @unique
  clientId     String
  client       Client      @relation(fields: [clientId], references: [id])
  contractId   String
  status       ClaimStatus @default(DECLARED)
  nature       String
  description  String
  incidentDate DateTime
  documents    Json        // URLs S3
  assignedTo   String?     // ID gestionnaire sinistres
  notes        ClaimNote[]
  createdAt    DateTime    @default(now())
  updatedAt    DateTime    @updatedAt
}

model ClaimNote {
  id        String   @id @default(cuid())
  claimId   String
  claim     Claim    @relation(fields: [claimId], references: [id])
  authorId  String
  content   String
  createdAt DateTime @default(now())
}

model AdminUser {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  role         AdminRole
  isActive     Boolean   @default(true)
  lastLoginAt  DateTime?
  createdAt    DateTime  @default(now())
}

model AuditLog {
  id         String   @id @default(cuid())
  actorId    String
  actorType  String   // client | admin
  action     String
  resource   String
  resourceId String?
  metadata   Json?
  ip         String?
  createdAt  DateTime @default(now())
}
```

### API REST — Endpoints principaux

```
# Public (sans auth)
GET    /api/products                    # Liste produits actifs
GET    /api/products/:slug              # Détail produit + formules publiques
GET    /api/formulas/private/:token     # Accès formule personnalisée
POST   /api/subscriptions              # Créer souscription (draft)
POST   /api/subscriptions/:id/submit   # Soumettre → moteur éligibilité
POST   /api/payments/wave/initiate     # Initier paiement Wave
POST   /api/payments/wave/callback     # Webhook Wave (sécurisé HMAC)
POST   /api/auth/login                 # Connexion client
POST   /api/auth/otp/send              # Envoyer OTP
POST   /api/auth/otp/verify            # Vérifier OTP

# Client (JWT requis, role: client)
GET    /api/client/dashboard           # Résumé contrats + KPIs
GET    /api/client/contracts           # Liste contrats
GET    /api/client/contracts/:id       # Détail contrat
GET    /api/client/contracts/:id/pdf   # Télécharger certificat
GET    /api/client/payments            # Historique paiements
POST   /api/client/claims              # Déclarer sinistre
GET    /api/client/claims              # Mes sinistres
PATCH  /api/client/profile             # Modifier profil
POST   /api/auth/change-password       # Changer MDP (1ère connexion)

# Admin (JWT requis, roles admin)
GET    /api/admin/dashboard            # KPIs temps réel
GET    /api/admin/subscriptions        # Liste + filtres + export
GET    /api/admin/subscriptions/:id    # Détail dossier
PATCH  /api/admin/products/:id/toggle  # Activer/désactiver produit
POST   /api/admin/formulas             # Créer formule (publique ou privée)
PATCH  /api/admin/formulas/:id         # Modifier formule (versionné)
GET    /api/admin/claims               # Liste sinistres
PATCH  /api/admin/claims/:id/status    # Changer statut sinistre
POST   /api/admin/claims/:id/notes     # Ajouter note gestionnaire
GET    /api/admin/reports/export       # Export Excel/PDF
```

---

## Architecture Frontend Web

### Structure des dossiers

```
frontend/src/
├── assets/
│   └── styles/
│       ├── tokens.css       # Design tokens SIMAS
│       └── base.css
├── components/
│   ├── ui/                  # Atomes
│   │   ├── SButton.vue      # Variants: primary|secondary|ghost|danger
│   │   ├── SInput.vue       # + validation state
│   │   ├── SBadge.vue       # Statuts contrats/sinistres
│   │   ├── SModal.vue
│   │   ├── SToast.vue
│   │   ├── SLoader.vue      # Skeleton + spinner
│   │   └── SFileUpload.vue  # Upload CNI
│   ├── layout/
│   │   ├── PublicHeader.vue
│   │   ├── PublicFooter.vue
│   │   ├── ClientSidebar.vue
│   │   └── AdminSidebar.vue
│   └── shared/
│       ├── ProductCard.vue
│       ├── FormulaCard.vue
│       ├── ContractCard.vue
│       ├── ClaimStatusBadge.vue
│       └── WavePaymentForm.vue
├── layouts/
│   ├── PublicLayout.vue     # Pages vitrine + souscription
│   ├── ClientLayout.vue     # Espace client (sidebar + navbar)
│   └── AdminLayout.vue      # Back-office (sidebar + navbar)
├── views/
│   ├── public/
│   │   ├── HomeView.vue            # M01
│   │   ├── ProductView.vue         # M02
│   │   ├── SubscriptionView.vue    # M03 (stepper 4 étapes)
│   │   ├── EligibilityResultView.vue # M04
│   │   └── PaymentView.vue         # M05
│   ├── auth/
│   │   ├── LoginView.vue
│   │   ├── OtpView.vue
│   │   └── ChangePasswordView.vue
│   ├── client/             # M07
│   │   ├── DashboardView.vue
│   │   ├── ContractsView.vue
│   │   ├── ContractDetailView.vue
│   │   ├── PaymentsView.vue
│   │   ├── ClaimsView.vue
│   │   ├── NewClaimView.vue
│   │   └── ProfileView.vue
│   └── admin/              # M09
│       ├── AdminDashboardView.vue
│       ├── SubscriptionsView.vue
│       ├── SubscriptionDetailView.vue
│       ├── ProductsView.vue
│       ├── FormulasView.vue
│       ├── ClaimsAdminView.vue
│       └── ReportsView.vue
├── composables/
│   ├── useSubscription.ts   # Logique souscription multi-steps
│   ├── useEligibility.ts    # Calcul âge + check eligibilité
│   ├── useWavePayment.ts    # Flux paiement Wave
│   ├── useFileUpload.ts     # Upload CNI + validation
│   ├── useToast.ts
│   └── usePagination.ts
├── stores/
│   ├── auth.store.ts        # JWT + user
│   ├── subscription.store.ts # Draft souscription (localStorage)
│   ├── ui.store.ts          # Theme, sidebar, notifications
│   └── admin.store.ts       # État back-office
└── services/
    ├── api.ts               # Instance axios + intercepteurs
    ├── auth.service.ts
    ├── products.service.ts
    ├── subscriptions.service.ts
    ├── payments.service.ts
    ├── client.service.ts
    └── admin.service.ts
```

---

## Design System SIMAS

### Tokens CSS

```css
:root {
  /* Couleurs SIM Assurances */
  --color-primary:    #004B9C;   /* Bleu marine — 60% */
  --color-secondary:  #51AEE2;   /* Bleu ciel — 30% */
  --color-accent-accident: #F97316; /* Orange */
  --color-accent-sante:    #EAB308; /* Jaune */
  --color-accent-dommage:  #EF4444; /* Rouge */

  /* Neutres */
  --color-bg:       #F8FAFC;
  --color-surface:  #FFFFFF;
  --color-border:   #E2E8F0;
  --color-text:     #0F172A;
  --color-muted:    #64748B;

  /* Sémantiques */
  --color-success: #10B981;
  --color-error:   #EF4444;
  --color-warning: #F59E0B;
  --color-info:    #3B82F6;

  /* Spacing (base 8pt) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-6: 24px; --space-8: 32px;
  --space-12: 48px; --space-16: 64px;

  /* Typographie — Montserrat */
  --font-sans: 'Montserrat', system-ui, sans-serif;
  --text-sm:   0.875rem;  /* 14px */
  --text-base: 1rem;      /* 16px */
  --text-lg:   1.125rem;  /* 18px */
  --text-xl:   1.25rem;   /* 20px */
  --text-2xl:  1.5rem;    /* 24px */
  --text-3xl:  1.875rem;  /* 30px */
  --text-4xl:  2.25rem;   /* 36px */

  /* Radius */
  --radius-sm: 4px; --radius-md: 8px;
  --radius-lg: 12px; --radius-xl: 16px;

  /* Ombres */
  --shadow-sm: 0 1px 2px rgba(0,0,0,.05);
  --shadow-md: 0 4px 6px -1px rgba(0,0,0,.1);
  --shadow-lg: 0 10px 15px -3px rgba(0,0,0,.1);
}
```

### Parcours UX — Souscription (M03)

Stepper 4 étapes, mobile-first, < 5 étapes (CDC 17.2) :

```
Étape 1: Souscripteur       → Nom, téléphone
Étape 2: Assuré + CNI       → Nom, tél, date naissance, CNI, activité
Étape 3: Bénéficiaire       → Nom, téléphone
Étape 4: Récapitulatif      → Vérification + soumission
         ↓ Moteur éligibilité (instantané)
[Éligible] → Page paiement Wave
[Non éligible] → Page résultat avec "Nous contacter"
```

Règles UX critiques pour le formulaire :
- Validation en temps réel sur `blur` (pas sur `input`)
- Calcul âge automatique depuis date naissance
- Sauvegarde brouillon dans `localStorage` (perte de connexion 3G)
- Progress bar visible en permanence
- Signaux de confiance CIMA à chaque étape critique

---

## Plan de Développement — 8 Phases (25 semaines)

---

### PHASE 0 — Setup & Foundation (2 semaines)

**Objectif** : Socle technique prêt, équipe alignée.

**Backend**
- [ ] Init repo monorepo (backend/ + frontend/)
- [ ] Configurer ESLint + Prettier + Husky (pre-commit hooks)
- [ ] Setup Prisma + migrations initiales (schéma complet)
- [ ] Variables d'env avec validation fail-fast
- [ ] Middleware global : Helmet, CORS, rate limiting, error handler
- [ ] Logger structuré (Pino) + request ID
- [ ] Setup Jest + Supertest (CI ready)
- [ ] Swagger/OpenAPI 3.0 auto-généré

**Frontend**
- [ ] Init Vue 3 + Vite + TypeScript + Tailwind CSS
- [ ] Intégrer Montserrat via Google Fonts
- [ ] Implémenter design tokens CSS (tokens.css)
- [ ] Créer composants UI de base : SButton, SInput, SBadge, SLoader
- [ ] Configurer vue-i18n (FR/EN) — fichiers locales vides
- [ ] Configurer Pinia + Vue Router avec structure layouts
- [ ] Axios instance + intercepteurs auth + gestion 401

**DevOps**
- [ ] Docker Compose : PostgreSQL + Backend + Frontend
- [ ] GitHub Actions : lint → test → build
- [ ] 3 environnements : dev / recette / production

**Livrables** : Repo configuré, DB up, API "hello world" documentée, design tokens + composants de base visuellement validés.

---

### PHASE 1 — Vitrine Publique (4 semaines)

**Modules** : M01 (Page d'accueil) + M02 (Page Produit & Formules)

**Backend**
- [ ] `GET /api/products` — liste produits actifs (avec formules publiques)
- [ ] `GET /api/products/:slug` — détail produit + formules
- [ ] `GET /api/formulas/private/:token` — accès formule privée (vérif token + expiry)
- [ ] Seed : Produit "Individuel Accident" + 2-3 formules de démo
- [ ] Tests unitaires services + tests intégration routes

**Frontend**
- [ ] `PublicLayout.vue` : Header (logo, nav, sélecteur langue, btn connexion) + Footer (mentions légales, CIMA)
- [ ] `HomeView.vue` :
  - Section Hero (bannière + CTA "Voir les formules")
  - Section Produits (4 ProductCard.vue avec couleur accent par produit)
  - Section Réassurance (3 points de confiance)
  - Section FAQ souscription
- [ ] `ProductView.vue` :
  - Bannière produit
  - FormulaCard.vue : nom, garanties, prime mensuelle/annuelle, bouton "Choisir"
  - Toggle vue cartes / tableau comparatif
  - Formules privées masquées (non listées)
- [ ] Responsive 100% mobile-first (optimisé 3G : lazy loading images, WebP)
- [ ] Intégration i18n FR/EN sur toutes les pages publiques

**UX à valider** :
- Le CTA "Choisir cette formule" doit être above the fold sur mobile
- Chaque carte produit = couleur accent distincte (orange/jaune/rouge/bleu)
- Produit inactif = invisible (géré côté API)

**Tests** : Vérifier que les formules privées n'apparaissent jamais sur la page publique.

---

### PHASE 2 — Souscription + Éligibilité + Paiement Wave (4 semaines)

**Modules** : M03 + M04 + M05

**Backend**
- [ ] `POST /api/subscriptions` — créer draft (statut DRAFT)
- [ ] `POST /api/subscriptions/:id/submit` — moteur éligibilité
  ```typescript
  // Logique éligibilité Individuel Accident
  const age = calculateAge(insuredBirthDate); // depuis date naissance
  const isEligible = age <= 60;
  // → status = PENDING_PAYMENT ou NOT_ELIGIBLE
  // → Si NOT_ELIGIBLE : enregistrer + clore (pas de paiement)
  ```
- [ ] Upload CNI → S3 (Multer + AWS SDK)
- [ ] `POST /api/payments/wave/initiate` — initier transaction Wave CI
- [ ] `POST /api/payments/wave/callback` — webhook Wave (HMAC signature vérifiée)
  - Vérif idempotence (transaction déjà traitée ?)
  - Si succès → déclencher M06 (création compte + contrat)
  - Délai expiration : 15 min / max 3 tentatives
- [ ] Journalisation toutes les tentatives paiement (audit log)
- [ ] Tests : cas éligible, cas non éligible, callback Wave succès/échec

**Frontend**
- [ ] `SubscriptionView.vue` — Stepper 4 étapes :
  - Étape 1 : Souscripteur (nom, téléphone format CI)
  - Étape 2 : Assuré + CNI (nom, tél, date naissance, CNI upload, activité)
  - Étape 3 : Bénéficiaire (nom, téléphone)
  - Étape 4 : Récapitulatif (lecture seule + btn Soumettre)
- [ ] `useSubscription.ts` composable — gestion état stepper + draft localStorage
- [ ] `useEligibility.ts` — calcul âge automatique + check immédiat
- [ ] `SFileUpload.vue` — drag & drop CNI, preview, validation format/taille (max 5Mo)
- [ ] `EligibilityResultView.vue` :
  - ✅ Éligible : message positif + redirect auto vers paiement
  - ❌ Non éligible : motif clair + bouton "Nous contacter"
- [ ] `PaymentView.vue` :
  - Récapitulatif formule + prime + durée
  - Champ numéro Wave CI
  - États : en attente confirmation, succès, échec
  - Countdown 15 min visible
- [ ] `useWavePayment.ts` — polling statut paiement (toutes les 3s, max 5 min)

**Sécurité** : TLS 1.3, tokens de transaction uniques, chiffrement AES-256 données sensibles au repos.

---

### PHASE 3 — Création Compte + Espace Client (3 semaines)

**Modules** : M06 + M07

**Backend**
- [ ] Service post-paiement (déclenché par callback Wave) :
  - Vérification unicité client (téléphone + CNI)
  - Création compte client (username auto-généré, MDP temporaire)
  - Création contrat avec numéro unique
  - Génération certificat d'assurance PDF (PDFKit)
  - Upload PDF → S3
- [ ] Service notifications (déclenché après création compte) :
  - SMS Gateway : username + MDP + lien connexion (toujours)
  - WhatsApp Business : si numéro WhatsApp détecté
  - SMTP/SendGrid : si e-mail fourni (avec certificat PDF en PJ)
- [ ] Routes espace client (JWT 24h) :
  - `GET /api/client/dashboard`
  - `GET /api/client/contracts` + `/:id` + `/:id/pdf`
  - `GET /api/client/payments`
  - `PATCH /api/client/profile`
  - `POST /api/auth/change-password`
- [ ] OTP : `POST /api/auth/otp/send` + `POST /api/auth/otp/verify`
- [ ] Tests : flux complet post-paiement, génération PDF, envoi notifications

**Frontend**
- [ ] `LoginView.vue` — email/téléphone + MDP + lien OTP
- [ ] `OtpView.vue` — saisie code OTP (6 chiffres, countdown renvoi)
- [ ] `ChangePasswordView.vue` — forcé à la 1ère connexion
- [ ] `ClientLayout.vue` — sidebar avec avatar, menu, badge notifications
- [ ] `DashboardView.vue` :
  - Cards : contrats actifs, prochaine échéance, sinistres en cours, notifs non lues
  - Accès direct catalogue produits
- [ ] `ContractsView.vue` + `ContractDetailView.vue` :
  - Statut badge (actif/suspendu/expiré)
  - Btn télécharger certificat PDF + conditions générales
  - Btn renouveler / résilier
- [ ] `PaymentsView.vue` — historique + reçus téléchargeables
- [ ] `ProfileView.vue` — modifier coordonnées, préférences notifs, MDP

---

### PHASE 4 — Back-office Admin + Sinistres (4 semaines)

**Modules** : M08 (Sinistres) + M09 (Back-office)

**Backend**
- [ ] Auth admin séparée (JWT 8h, sessions inactives 30 min)
- [ ] RBAC complet : 4 rôles (Super-Admin, Admin Compagnie, Gestionnaire Sinistres, Gestionnaire Commercial)
- [ ] Routes admin produits/formules :
  - `PATCH /api/admin/products/:id/toggle`
  - `POST /api/admin/formulas` (public ou privée)
  - `PATCH /api/admin/formulas/:id` — versionné (contrats existants non impactés)
  - `POST /api/admin/formulas/:id/share` — générer lien privé (durée limitée)
- [ ] Routes admin souscriptions :
  - `GET /api/admin/subscriptions` — filtres produit/statut/date/formule
  - Export Excel (exceljs) + PDF
- [ ] Routes sinistres :
  - `POST /api/client/claims` — déclarer (client)
  - `GET /api/admin/claims` + `PATCH /api/admin/claims/:id/status`
  - `POST /api/admin/claims/:id/notes` — notes gestionnaire
  - Workflow : DECLARED → UNDER_REVIEW → VALIDATED/REJECTED → COMPENSATED
- [ ] Dashboard admin temps réel :
  - KPIs : souscriptions du jour, primes collectées, sinistres en cours
  - Ratio S/P, taux de conversion par produit
- [ ] Audit log complet (toutes actions admin)

**Frontend**
- [ ] `AdminLayout.vue` — sidebar avec menu par rôle (items masqués selon droits)
- [ ] `AdminDashboardView.vue` — KPIs temps réel (graphiques recharts/chart.js)
- [ ] `SubscriptionsView.vue` — DataTable filtrée, pagination, export
- [ ] `SubscriptionDetailView.vue` — fiche complète dossier
- [ ] `ProductsView.vue` — toggle actif/inactif par produit
- [ ] `FormulasView.vue` — CRUD formules + création lien privé + copier lien
- [ ] `ClaimsAdminView.vue` — liste sinistres + changement statut + notes
- [ ] `NewClaimView.vue` (client) — déclaration sinistre avec upload pièces
- [ ] `ClaimsView.vue` (client) — suivi statut sinistres

---

### PHASE 5 — Mobile + Notifications + Reporting (3 semaines)

**Backend**
- [ ] API mobile-ready (déjà REST — adapter si besoin)
- [ ] Push notifications (Firebase Cloud Messaging)
- [ ] Réconciliation quotidienne Wave (CRON job)
- [ ] Rapports exportables : période, produit, formule, statut

**Mobile (React Native)**
- [ ] Setup React Native + navigation (React Navigation)
- [ ] Écrans : Accueil → Produit → Souscription → Éligibilité → Paiement Wave
- [ ] Espace client mobile : dashboard, contrats, sinistres
- [ ] Biométrie (Face ID / empreinte) pour connexion
- [ ] Mode offline partiel (brouillon souscription)
- [ ] Optimisation 3G : images compressées, lazy loading

---

### PHASE 6 — Produits Décès, Secupro, Home (3 semaines)

**Objectif** : Reproduire le parcours complet pour les 3 produits restants.

- [ ] Formulaires de souscription spécifiques à chaque produit (équipe métier fournit les champs)
- [ ] Critères d'éligibilité propres à chaque produit
- [ ] Formules et garanties dans la DB
- [ ] Tests E2E complets par produit

---

### PHASE 7 — Tests Charge, Sécurité & Go-Live (2 semaines)

**Tests de charge**
- [ ] k6 / Artillery : 500 utilisateurs simultanés sans dégradation
- [ ] Objectifs SLA :
  - Page d'accueil < 2s (3G/4G)
  - API P95 < 500ms
  - Paiement Wave E2E < 30s
  - Génération PDF < 5s
  - Envoi identifiants < 60s

**Sécurité (OWASP Top 10)**
- [ ] Audit : injection SQL, XSS, CSRF, IDOR, broken auth
- [ ] Scan CVSS : 0 vulnérabilité critique (CVSS ≥ 9)
- [ ] Vérifier : rate limiting auth (10 req/15min), TLS 1.3, bcrypt factor ≥ 12

**Conformité**
- [ ] Validation conformité CIMA (documents contractuels)
- [ ] Vérification protection données (loi ivoirienne 2013-450)
- [ ] Durée conservation données : 2 ans

**Go-live**
- [ ] Migration base de données production
- [ ] Configuration CDN + Nginx
- [ ] Monitoring (uptime ≥ 99.5%)
- [ ] Sauvegarde quotidienne configurée (RTO < 4h, RPO < 24h)
- [ ] Recette finale client + sign-off

---

## Récapitulatif des Phases

| Phase | Durée | Focus | Criticité |
|-------|-------|-------|-----------|
| 0 | 2 sem. | Setup + Design System + DB | 🔴 Critique |
| 1 | 4 sem. | Vitrine publique + Catalogue | 🔴 Critique |
| 2 | 4 sem. | Souscription + Éligibilité + Wave | 🔴 Critique |
| 3 | 3 sem. | Compte client + Espace client | 🔴 Critique |
| 4 | 4 sem. | Back-office + Sinistres | 🟠 Important |
| 5 | 3 sem. | Mobile + Notifications + Reporting | 🟠 Important |
| 6 | 3 sem. | Produits Décès / Secupro / Home | 🟡 Phase 2 |
| 7 | 2 sem. | Tests charge + Sécurité + Go-live | 🔴 Critique |
| **Total** | **25 sem.** | | |

---

## Points d'Attention Critiques

**1. Webhook Wave CI** — Point le plus risqué techniquement. Implémenter l'idempotence dès le départ (clé unique par transaction). Tester en sandbox Wave avant la prod.

**2. Versioning des formules** — Obligatoire : un contrat souscrit doit toujours référencer la version de la formule au moment de la souscription. Ne jamais modifier une formule en place.

**3. Sauvegarde brouillon** — Le formulaire de souscription doit survivre à une coupure 3G. `localStorage` côté client + endpoint `PATCH /subscriptions/:id` pour sync serveur.

**4. Upload CNI** — Valider côté backend (taille, type MIME réel, pas juste extension). Stocker sur S3 avec accès signé (URLs présignées, jamais publiques).

**5. Séparation auth client / admin** — JWT séparés, durées différentes (24h vs 8h), routes séparées. Ne jamais mélanger les deux namespaces.

**6. Performance 3G** — Public cible en Côte d'Ivoire. Images WebP, lazy loading, bundle split par route, compression Brotli sur Nginx.

---

*Document généré le 16/04/2026 — SIM Assurances CI*
