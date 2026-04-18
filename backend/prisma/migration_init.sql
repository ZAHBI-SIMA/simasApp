-- ============================================================
-- SIMAS — Migration initiale
-- SIM Assurances Côte d'Ivoire
-- CDC-APP-ASSUR-2026-001 (rev. formules Individuel Accident)
-- ============================================================

-- Activer l'extension pour les UUIDs si nécessaire
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── ENUMS ────────────────────────────────────────────────────────────────────

CREATE TYPE "AdminRole" AS ENUM (
  'SUPER_ADMIN',
  'ADMIN_COMPAGNIE',
  'GESTIONNAIRE_SINISTRES',
  'GESTIONNAIRE_COMMERCIAL'
);

CREATE TYPE "SubscriptionStatus" AS ENUM (
  'DRAFT',
  'PENDING_PAYMENT',
  'NOT_ELIGIBLE',
  'ACTIVE',
  'SUSPENDED',
  'EXPIRED',
  'CANCELLED'
);

CREATE TYPE "ClaimStatus" AS ENUM (
  'DECLARED',
  'UNDER_REVIEW',
  'MISSING_DOCUMENTS',
  'VALIDATED',
  'REJECTED',
  'COMPENSATED'
);

CREATE TYPE "NotificationChannel" AS ENUM (
  'SMS',
  'WHATSAPP',
  'EMAIL'
);

-- Classe de risque activité (Individuel Accident)
CREATE TYPE "ActivityClass" AS ENUM (
  'CLASS_1',  -- Sédentaire / libéral / administratif
  'CLASS_2',  -- Déplacements réguliers ou travail manuel léger
  'CLASS_3',  -- Travail manuel avec outils/engins dangereux
  'CLASS_4'   -- Travail manuel en activité à haut risque
);

-- ── PRODUCTS ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS products (
  id           TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  slug         TEXT UNIQUE NOT NULL,
  name         TEXT NOT NULL,
  description  TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  is_active    BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order   INTEGER NOT NULL DEFAULT 0,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── FORMULAS ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS formulas (
  id                TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  product_id        TEXT NOT NULL REFERENCES products(id),
  name              TEXT NOT NULL,
  description       TEXT,
  guarantees        JSONB NOT NULL DEFAULT '[]',

  -- Grille tarifaire par classe de risque (prime annuelle FCFA)
  -- {"1": 10000, "2": 12000, "3": 14000, "4": 17000}
  pricing_grid      JSONB NOT NULL DEFAULT '{}',

  -- Option 1 — Décès Toutes Causes (surprime annuelle fixe, NULL si non disponible)
  option1_surcharge DECIMAL(10,2),

  -- Option 2 — Indemnité Journalière
  -- [{"dailyAmount": 1500, "byClass": {"1": 1200, "2": 2000, "3": 4100, "4": 5000}}]
  option2_surcharges JSONB,

  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  is_private        BOOLEAN NOT NULL DEFAULT FALSE,
  private_token     TEXT UNIQUE,
  token_expires_at  TIMESTAMPTZ,
  version           INTEGER NOT NULL DEFAULT 1,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_formulas_product_id    ON formulas(product_id);
CREATE INDEX IF NOT EXISTS idx_formulas_active_private ON formulas(is_active, is_private);

-- ── CLIENTS ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS clients (
  id                   TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  username             TEXT UNIQUE NOT NULL,
  full_name            TEXT NOT NULL,
  phone                TEXT UNIQUE NOT NULL,
  cni_number           TEXT UNIQUE NOT NULL,
  cni_file_url         TEXT NOT NULL,
  activity_type        TEXT NOT NULL,
  email                TEXT,
  password_hash        TEXT NOT NULL,
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  notif_sms            BOOLEAN NOT NULL DEFAULT TRUE,
  notif_whatsapp       BOOLEAN NOT NULL DEFAULT FALSE,
  notif_email          BOOLEAN NOT NULL DEFAULT FALSE,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clients_phone      ON clients(phone);
CREATE INDEX IF NOT EXISTS idx_clients_cni_number ON clients(cni_number);

-- ── SUBSCRIPTIONS ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS subscriptions (
  id                     TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  product_id             TEXT NOT NULL REFERENCES products(id),
  formula_id             TEXT NOT NULL REFERENCES formulas(id),
  client_id              TEXT REFERENCES clients(id),
  status                 "SubscriptionStatus" NOT NULL DEFAULT 'DRAFT',

  -- Souscripteur
  subscriber_name        TEXT NOT NULL,
  subscriber_phone       TEXT NOT NULL,

  -- Assuré
  insured_name           TEXT NOT NULL,
  insured_phone          TEXT NOT NULL,
  insured_birth_date     TIMESTAMPTZ NOT NULL,
  insured_cni_number     TEXT NOT NULL,
  activity_type          TEXT NOT NULL,

  -- Classe de risque (Individuel Accident)
  activity_class         "ActivityClass",

  -- Bénéficiaire
  beneficiary_name       TEXT NOT NULL,
  beneficiary_phone      TEXT NOT NULL,

  -- Options souscrites
  -- {"option1": true, "option2": {"selected": true, "dailyAmount": 1500}}
  selected_options       JSONB,

  -- Éligibilité
  is_eligible            BOOLEAN,
  eligibility_age        INTEGER,
  eligibility_reason     TEXT,

  -- Paiement Wave
  wave_transaction_id    TEXT UNIQUE,
  wave_phone_number      TEXT,
  wave_status            TEXT,
  wave_callback_payload  JSONB,
  payment_attempts       INTEGER NOT NULL DEFAULT 0,
  last_payment_attempt_at TIMESTAMPTZ,
  paid_at                TIMESTAMPTZ,

  -- Contrat
  contract_number        TEXT UNIQUE,
  contract_pdf_url       TEXT,
  start_date             TIMESTAMPTZ,
  end_date               TIMESTAMPTZ,

  -- Snapshot formule
  formula_version        INTEGER NOT NULL,
  premium_paid           DECIMAL(10,2),
  premium_frequency      TEXT,

  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_status        ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_client_id     ON subscriptions(client_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_formula_id    ON subscriptions(formula_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_product_id    ON subscriptions(product_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_wave_tx_id    ON subscriptions(wave_transaction_id);

-- ── CLAIMS ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS claims (
  id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  claim_number    TEXT UNIQUE NOT NULL,
  client_id       TEXT NOT NULL REFERENCES clients(id),
  contract_number TEXT NOT NULL,
  product_id      TEXT NOT NULL,
  status          "ClaimStatus" NOT NULL DEFAULT 'DECLARED',
  nature          TEXT NOT NULL,
  description     TEXT NOT NULL,
  incident_date   TIMESTAMPTZ NOT NULL,
  documents       JSONB NOT NULL DEFAULT '[]',
  assigned_to     TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_claims_client_id       ON claims(client_id);
CREATE INDEX IF NOT EXISTS idx_claims_status          ON claims(status);
CREATE INDEX IF NOT EXISTS idx_claims_contract_number ON claims(contract_number);

-- ── CLAIM NOTES ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS claim_notes (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  claim_id    TEXT NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
  author_id   TEXT NOT NULL,
  author_role TEXT NOT NULL,
  content     TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_claim_notes_claim_id ON claim_notes(claim_id);

-- ── ADMIN USERS ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS admin_users (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  email         TEXT UNIQUE NOT NULL,
  full_name     TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          "AdminRole" NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_admin_users_email ON admin_users(email);

-- ── CLIENT NOTIFICATIONS ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS client_notifications (
  id         TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  client_id  TEXT NOT NULL REFERENCES clients(id),
  channel    "NotificationChannel" NOT NULL,
  subject    TEXT,
  content    TEXT NOT NULL,
  sent_at    TIMESTAMPTZ,
  status     TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_notifications_client_id ON client_notifications(client_id);

-- ── AUDIT LOGS ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS audit_logs (
  id          TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
  actor_id    TEXT NOT NULL,
  actor_type  TEXT NOT NULL,
  actor_role  TEXT,
  action      TEXT NOT NULL,
  resource    TEXT NOT NULL,
  resource_id TEXT,
  metadata    JSONB,
  ip_address  TEXT,
  user_agent  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor_id   ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource   ON audit_logs(resource, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- ── TRIGGERS updated_at ───────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_products_updated_at       BEFORE UPDATE ON products       FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_formulas_updated_at       BEFORE UPDATE ON formulas       FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_clients_updated_at        BEFORE UPDATE ON clients        FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_subscriptions_updated_at  BEFORE UPDATE ON subscriptions  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_claims_updated_at         BEFORE UPDATE ON claims         FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_admin_users_updated_at    BEFORE UPDATE ON admin_users    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── SEED — Produits initiaux ──────────────────────────────────────────────────

INSERT INTO products (id, slug, name, description, accent_color, is_active, sort_order)
VALUES
  ('prod_accident', 'individuel-accident', 'Individuel Accident', 'Couverture des accidents corporels individuels', '#F97316', TRUE,  1),
  ('prod_deces',    'deces',               'Décès',               'Couverture en cas de décès de l''assuré',          '#EAB308', FALSE, 2),
  ('prod_secupro',  'secupro',             'Secupro',             'Couverture professionnelle sécurisée',             '#EF4444', FALSE, 3),
  ('prod_home',     'home',                'Home',                'Couverture habitation et biens',                   '#51AEE2', FALSE, 4)
ON CONFLICT (slug) DO NOTHING;

-- ── SEED — Formules Individuel Accident (F1–F4, grille tarifaire par classe) ──
--
-- Garanties de base (toutes formules) :
--   - Décès Accidentel
--   - Invalidité Permanente Totale (IPT)
--   - Frais Médicaux (FM)
--
-- Classes de risque :
--   Classe 1 : Sédentaire / libéral / administratif
--   Classe 2 : Déplacements réguliers ou travail manuel léger
--   Classe 3 : Travail manuel avec outils/engins dangereux
--   Classe 4 : Travail manuel en activité à haut risque (BTP, pompiers…)
--
-- Option 1 — Décès Toutes Causes : surprime annuelle fixe par formule
-- Option 2 — Indemnité Journalière : surprime annuelle par montant journalier × classe
--   Montants IJ disponibles : 1 500 FCFA/j | 2 000 FCFA/j | 3 000 FCFA/j

INSERT INTO formulas (
  product_id, name, description, guarantees,
  pricing_grid, option1_surcharge, option2_surcharges,
  is_active, is_private, version
)
VALUES
  -- F1 : Décès/IPT 250 000 FCFA | FM 150 000 FCFA
  (
    'prod_accident',
    'F1 — Essentiel',
    'Protection de base : Décès accidentel & IPT 250 000 FCFA, Frais médicaux 150 000 FCFA',
    '[
      {"label":"Décès accidentel","included":true,"amount":"250 000 FCFA"},
      {"label":"Invalidité Permanente Totale","included":true,"amount":"250 000 FCFA"},
      {"label":"Frais médicaux","included":true,"amount":"150 000 FCFA"}
    ]',
    '{"1": 10000, "2": 12000, "3": 14000, "4": 17000}',
    1300,
    '[
      {"dailyAmount": 1500, "byClass": {"1": 1200, "2": 2000, "3": 4100, "4": 5000}},
      {"dailyAmount": 2000, "byClass": {"1": 1500, "2": 2500, "3": 5200, "4": 6500}},
      {"dailyAmount": 3000, "byClass": {"1": 2000, "2": 3500, "3": 7500, "4": 9500}}
    ]',
    TRUE, FALSE, 1
  ),
  -- F2 : Décès/IPT 500 000 FCFA | FM 200 000 FCFA
  (
    'prod_accident',
    'F2 — Confort',
    'Protection confort : Décès accidentel & IPT 500 000 FCFA, Frais médicaux 200 000 FCFA',
    '[
      {"label":"Décès accidentel","included":true,"amount":"500 000 FCFA"},
      {"label":"Invalidité Permanente Totale","included":true,"amount":"500 000 FCFA"},
      {"label":"Frais médicaux","included":true,"amount":"200 000 FCFA"}
    ]',
    '{"1": 10000, "2": 12000, "3": 14500, "4": 17500}',
    2600,
    '[
      {"dailyAmount": 1500, "byClass": {"1": 1200, "2": 2000, "3": 4100, "4": 5000}},
      {"dailyAmount": 2000, "byClass": {"1": 1500, "2": 2500, "3": 5200, "4": 6500}},
      {"dailyAmount": 3000, "byClass": {"1": 2000, "2": 3500, "3": 7500, "4": 9500}}
    ]',
    TRUE, FALSE, 1
  ),
  -- F3 : Décès/IPT 1 000 000 FCFA | FM 250 000 FCFA
  (
    'prod_accident',
    'F3 — Premium',
    'Protection premium : Décès accidentel & IPT 1 000 000 FCFA, Frais médicaux 250 000 FCFA',
    '[
      {"label":"Décès accidentel","included":true,"amount":"1 000 000 FCFA"},
      {"label":"Invalidité Permanente Totale","included":true,"amount":"1 000 000 FCFA"},
      {"label":"Frais médicaux","included":true,"amount":"250 000 FCFA"}
    ]',
    '{"1": 12000, "2": 15000, "3": 18000, "4": 22500}',
    5200,
    '[
      {"dailyAmount": 1500, "byClass": {"1": 1200, "2": 2000, "3": 4100, "4": 5000}},
      {"dailyAmount": 2000, "byClass": {"1": 1500, "2": 2500, "3": 5200, "4": 6500}},
      {"dailyAmount": 3000, "byClass": {"1": 2000, "2": 3500, "3": 7500, "4": 9500}}
    ]',
    TRUE, FALSE, 1
  ),
  -- F4 : Décès/IPT 2 000 000 FCFA | FM 300 000 FCFA
  (
    'prod_accident',
    'F4 — Excellence',
    'Protection maximale : Décès accidentel & IPT 2 000 000 FCFA, Frais médicaux 300 000 FCFA',
    '[
      {"label":"Décès accidentel","included":true,"amount":"2 000 000 FCFA"},
      {"label":"Invalidité Permanente Totale","included":true,"amount":"2 000 000 FCFA"},
      {"label":"Frais médicaux","included":true,"amount":"300 000 FCFA"}
    ]',
    '{"1": 14000, "2": 17000, "3": 20500, "4": 26500}',
    10500,
    '[
      {"dailyAmount": 1500, "byClass": {"1": 1200, "2": 2000, "3": 4100, "4": 5000}},
      {"dailyAmount": 2000, "byClass": {"1": 1500, "2": 2500, "3": 5200, "4": 6500}},
      {"dailyAmount": 3000, "byClass": {"1": 2000, "2": 3500, "3": 7500, "4": 9500}}
    ]',
    TRUE, FALSE, 1
  )
ON CONFLICT DO NOTHING;

-- Super Admin par défaut (MDP à changer obligatoirement)
-- Identifiants : admin@simassurance.com / Admin@2026
-- Hash bcrypt rounds 12
INSERT INTO admin_users (email, full_name, password_hash, role, is_active)
VALUES (
  'admin@simassurance.com',
  'Super Administrateur',
  '$2b$12$zw8DN8zTiaV.muZkFvbX9e1kwESBtaBe3sy8nIWNB9e/O0c2FH1jO',
  'SUPER_ADMIN',
  TRUE
)
ON CONFLICT (email) DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────────────
-- Migration terminée ✅
-- Tables créées : products, formulas, clients, subscriptions,
--                 claims, claim_notes, admin_users,
--                 client_notifications, audit_logs
-- ENUMs         : AdminRole, SubscriptionStatus, ClaimStatus,
--                 NotificationChannel, ActivityClass
-- ─────────────────────────────────────────────────────────────────────────────
