<template>
  <div class="test-page">

    <!-- ── Bandeau "mode test" ─────────────────────────────────────────────── -->
    <div class="test-banner">
      <span class="test-banner-icon">🧪</span>
      <span>Mode Test — Aucun paiement réel ne sera effectué</span>
    </div>

    <!-- ── Contenu principal ──────────────────────────────────────────────── -->
    <div class="test-wrapper">

      <!-- État : succès ────────────────────────────────────────────────────── -->
      <Transition name="fade" mode="out-in">
        <div v-if="confirmed" key="success" class="success-card">
          <div class="success-icon">✅</div>
          <h1 class="success-title">Paiement confirmé !</h1>
          <p class="success-sub">Votre souscription est maintenant active.</p>

          <div class="success-contract">
            <span class="contract-label">N° de contrat</span>
            <span class="contract-value">{{ contractNumber }}</span>
          </div>

          <div v-if="productName" class="success-meta">
            <span>{{ productName }}</span>
            <span v-if="formulaName"> — {{ formulaName }}</span>
          </div>

          <div class="success-actions">
            <RouterLink to="/" class="btn-home">← Retour à l'accueil</RouterLink>
          </div>
        </div>

        <!-- État : formulaire paiement ───────────────────────────────────── -->
        <div v-else key="form" class="payment-card">

          <!-- En-tête produit ──────────────────────────────────────────────── -->
          <div class="payment-header">
            <div class="payment-header-badge">SIMULATION</div>
            <h1 class="payment-product">{{ q.product || 'Souscription' }}</h1>
            <p class="payment-subscriber">{{ q.name || 'Souscripteur' }}</p>
          </div>

          <!-- Montant principal ───────────────────────────────────────────── -->
          <div class="payment-amount-block">
            <span class="payment-amount-label">
              {{ isInstallment ? `Versement initial (${isInstallment ? upfrontPctDisplay + '%' : ''})` : 'Prime annuelle' }}
            </span>
            <span class="payment-amount-value">{{ fmtAmount(Number(q.amount)) }}</span>
          </div>

          <!-- Détail échelonné ────────────────────────────────────────────── -->
          <div v-if="isInstallment" class="installment-detail">
            <div class="installment-row installment-row--header">
              <span>Versement initial</span>
              <span>{{ fmtAmount(Number(q.amount)) }}</span>
            </div>
            <div class="installment-row">
              <span>{{ q.installmentCount }} mensualité{{ Number(q.installmentCount) > 1 ? 's' : '' }}</span>
              <span>{{ fmtAmount(Number(q.monthlyAmount)) }}/mois</span>
            </div>
            <div class="installment-row installment-row--total">
              <span>Total prime</span>
              <span>{{ fmtAmount(Number(q.amount) + Number(q.monthlyAmount) * Number(q.installmentCount)) }}</span>
            </div>
            <p class="installment-note">
              Les mensualités seront prélevées le 5 de chaque mois.
            </p>
          </div>

          <!-- Icône Wave simulée ──────────────────────────────────────────── -->
          <div class="wave-mock">
            <div class="wave-mock-logo">
              <span class="wave-mock-w">W</span>
              <span class="wave-mock-text">Wave (simulé)</span>
            </div>
            <div class="wave-mock-phone">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
              </svg>
              <span>Paiement mobile sécurisé</span>
            </div>
          </div>

          <!-- Bouton confirmer ─────────────────────────────────────────────── -->
          <button
            class="btn-confirm"
            @click="confirm"
            :disabled="loading"
          >
            <span v-if="loading" class="btn-spinner"></span>
            <span v-else>✓ &nbsp;Simuler un paiement réussi</span>
          </button>

          <!-- Erreur ──────────────────────────────────────────────────────── -->
          <p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>

          <!-- Lien annuler ─────────────────────────────────────────────────── -->
          <div class="cancel-link">
            <RouterLink to="/">✕ Annuler et revenir à l'accueil</RouterLink>
          </div>

        </div>
      </Transition>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const route     = useRoute();
const router    = useRouter();
const authStore = useAuthStore();

// ── Query params ──────────────────────────────────────────────────────────────
const q = computed(() => ({
  ref:              String(route.query.ref  ?? ''),
  amount:           String(route.query.amount ?? '0'),
  mode:             String(route.query.mode ?? 'once'),
  name:             String(route.query.name ?? ''),
  product:          String(route.query.product ?? ''),
  installmentCount: String(route.query.installmentCount ?? '0'),
  monthlyAmount:    String(route.query.monthlyAmount ?? '0'),
}));

const isInstallment   = computed(() => q.value.mode === 'installment');
const upfrontPctDisplay = computed(() => {
  const total   = Number(q.value.amount) + Number(q.value.monthlyAmount) * Number(q.value.installmentCount);
  if (!total) return 30;
  return Math.round((Number(q.value.amount) / total) * 100);
});

// ── State ─────────────────────────────────────────────────────────────────────
const loading        = ref(false);
const confirmed      = ref(false);
const errorMsg       = ref('');
const contractNumber = ref('');
const productName    = ref('');
const formulaName    = ref('');

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmtAmount(n: number) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' FCFA';
}

// ── Actions ───────────────────────────────────────────────────────────────────
async function confirm() {
  if (!q.value.ref) {
    errorMsg.value = 'Identifiant de souscription manquant.';
    return;
  }
  loading.value  = true;
  errorMsg.value = '';
  try {
    const res  = await api.post(`/subscriptions/${q.value.ref}/test-confirm`);
    const data = res.data?.data ?? res.data ?? {};

    // ── Auto-login : stocker le JWT et rediriger vers le dashboard ──────────
    if (data.token && data.user) {
      authStore.setClientSession({ token: data.token, user: data.user });
      sessionStorage.setItem('skipPasswordChange', '1');
      await router.push({
        name:  'ClientDashboard',
        query: { nouveau: q.value.ref },
      });
      return;
    }

    // Fallback (cas dégradé : pas de token) — rediriger vers le login client
    // au lieu d'afficher une page statique avec "Retour à l'accueil".
    await router.push({ name: 'Login' });
  } catch (e: any) {
    const msg = e?.response?.data?.message ?? e?.message ?? 'Erreur lors de la confirmation';
    errorMsg.value = msg;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
/* ── Page ──────────────────────────────────────────────────────────────────── */
.test-page {
  min-height: 100vh;
  background: #F0F4FF;
  display: flex;
  flex-direction: column;
}

/* ── Bandeau test ─────────────────────────────────────────────────────────── */
.test-banner {
  background: #1E40AF;
  color: white;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: .06em;
  text-align: center;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-transform: uppercase;
}
.test-banner-icon { font-size: 1rem; }

/* ── Wrapper centré ──────────────────────────────────────────────────────── */
.test-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 16px;
}

/* ── Carte paiement ──────────────────────────────────────────────────────── */
.payment-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, .12);
  width: 100%;
  max-width: 440px;
  overflow: hidden;
}

.payment-header {
  background: linear-gradient(135deg, #1D4ED8 0%, #3B82F6 100%);
  padding: 32px 28px 28px;
  text-align: center;
  color: white;
}
.payment-header-badge {
  display: inline-block;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: .1em;
  text-transform: uppercase;
  background: rgba(255,255,255,.2);
  border: 1px solid rgba(255,255,255,.3);
  border-radius: 100px;
  padding: 3px 12px;
  margin-bottom: 14px;
}
.payment-product {
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0 0 6px;
  line-height: 1.2;
}
.payment-subscriber {
  font-size: 0.9rem;
  opacity: .85;
  margin: 0;
}

/* ── Montant ─────────────────────────────────────────────────────────────── */
.payment-amount-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28px 28px 0;
  gap: 4px;
}
.payment-amount-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748B;
  text-transform: uppercase;
  letter-spacing: .05em;
}
.payment-amount-value {
  font-size: 2.2rem;
  font-weight: 900;
  color: #0F172A;
  letter-spacing: -.02em;
}

/* ── Détail échelonné ────────────────────────────────────────────────────── */
.installment-detail {
  margin: 20px 28px 0;
  background: #F8FAFC;
  border-radius: 12px;
  padding: 14px 16px;
  border: 1px solid #E2E8F0;
}
.installment-row {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: #475569;
  padding: 4px 0;
  font-weight: 500;
}
.installment-row--header { color: #1D4ED8; font-weight: 700; }
.installment-row--total {
  border-top: 1px solid #E2E8F0;
  margin-top: 6px;
  padding-top: 8px;
  font-weight: 800;
  color: #0F172A;
  font-size: 0.88rem;
}
.installment-note {
  font-size: 0.72rem;
  color: #94A3B8;
  margin: 8px 0 0;
  text-align: center;
}

/* ── Wave mock ───────────────────────────────────────────────────────────── */
.wave-mock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 20px 28px;
  padding: 12px 16px;
  background: #FFF7ED;
  border: 1.5px solid #FED7AA;
  border-radius: 12px;
}
.wave-mock-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}
.wave-mock-w {
  width: 32px;
  height: 32px;
  background: #F97316;
  color: white;
  font-weight: 900;
  font-size: 1rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.wave-mock-text {
  font-size: 0.8rem;
  font-weight: 700;
  color: #9A3412;
}
.wave-mock-phone {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72rem;
  color: #C2410C;
  font-weight: 600;
}

/* ── Bouton confirmer ────────────────────────────────────────────────────── */
.btn-confirm {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: calc(100% - 56px);
  margin: 0 28px;
  padding: 16px;
  background: linear-gradient(135deg, #16A34A 0%, #15803D 100%);
  color: white;
  font-size: 1rem;
  font-weight: 800;
  border: none;
  border-radius: 14px;
  cursor: pointer;
  transition: opacity .2s, transform .15s;
  letter-spacing: .01em;
}
.btn-confirm:hover:not(:disabled) {
  opacity: .92;
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(22, 163, 74, .4);
}
.btn-confirm:disabled {
  opacity: .65;
  cursor: not-allowed;
}
.btn-spinner {
  width: 18px;
  height: 18px;
  border: 2.5px solid rgba(255,255,255,.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Erreur ──────────────────────────────────────────────────────────────── */
.error-msg {
  text-align: center;
  color: #DC2626;
  font-size: 0.82rem;
  font-weight: 600;
  margin: 12px 28px 0;
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: 8px;
  padding: 10px;
}

/* ── Lien annuler ────────────────────────────────────────────────────────── */
.cancel-link {
  text-align: center;
  padding: 16px 28px 28px;
}
.cancel-link a {
  font-size: 0.8rem;
  color: #94A3B8;
  text-decoration: none;
  font-weight: 600;
  transition: color .15s;
}
.cancel-link a:hover { color: #DC2626; }

/* ── Carte succès ────────────────────────────────────────────────────────── */
.success-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, .12);
  width: 100%;
  max-width: 440px;
  padding: 48px 36px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}
.success-icon {
  font-size: 4rem;
  line-height: 1;
  animation: pop .5s cubic-bezier(.34,1.56,.64,1);
}
@keyframes pop {
  from { transform: scale(0); opacity: 0; }
  to   { transform: scale(1); opacity: 1; }
}
.success-title {
  font-size: 1.8rem;
  font-weight: 900;
  color: #0F172A;
  margin: 0;
}
.success-sub {
  font-size: 0.9rem;
  color: #64748B;
  margin: -4px 0 0;
}
.success-contract {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  background: #F0FDF4;
  border: 1.5px solid #BBF7D0;
  border-radius: 14px;
  padding: 16px 28px;
  width: 100%;
}
.contract-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: .08em;
  color: #16A34A;
}
.contract-value {
  font-size: 1.3rem;
  font-weight: 900;
  color: #0F172A;
  letter-spacing: .04em;
  font-family: 'Courier New', monospace;
}
.success-meta {
  font-size: 0.82rem;
  color: #64748B;
  font-weight: 500;
}
.success-actions { margin-top: 8px; }
.btn-home {
  display: inline-block;
  padding: 12px 28px;
  background: #1D4ED8;
  color: white;
  font-weight: 700;
  border-radius: 12px;
  text-decoration: none;
  font-size: 0.9rem;
  transition: opacity .15s;
}
.btn-home:hover { opacity: .85; }

/* ── Transition ──────────────────────────────────────────────────────────── */
.fade-enter-active, .fade-leave-active { transition: all .4s cubic-bezier(.16,1,.3,1); }
.fade-enter-from  { opacity: 0; transform: translateY(20px) scale(.97); }
.fade-leave-to    { opacity: 0; transform: translateY(-12px) scale(.97); }
</style>
