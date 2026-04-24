<template>
  <div class="payments-view">

    <!-- ── Bannière récapitulatif ─────────────────────────────────────────── -->
    <div class="summary-banner">
      <div class="summary-item">
        <div class="summary-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <div class="summary-body">
          <span class="summary-value" v-if="!loading">{{ formatCFA(summary.totalPaid) }}</span>
          <span class="summary-value skeleton-text" v-else>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span class="summary-label">Total des primes payées</span>
        </div>
      </div>

      <div class="summary-divider" />

      <div class="summary-item">
        <div class="summary-icon summary-icon--teal">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        </div>
        <div class="summary-body">
          <span class="summary-value" v-if="!loading">{{ summary.transactionCount }}</span>
          <span class="summary-value skeleton-text" v-else>&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span class="summary-label">Transactions effectuées</span>
        </div>
      </div>

      <div class="summary-divider" />

      <div class="summary-item">
        <div class="summary-icon summary-icon--purple">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
            <line x1="1" y1="10" x2="23" y2="10"/>
          </svg>
        </div>
        <div class="summary-body">
          <span class="summary-value" v-if="!loading">Wave</span>
          <span class="summary-value skeleton-text" v-else>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>
          <span class="summary-label">Mode de paiement</span>
        </div>
      </div>
    </div>

    <!-- ── Erreur ────────────────────────────────────────────────────────── -->
    <div v-if="error" class="error-banner">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {{ error }}
    </div>

    <!-- ── Skeleton ──────────────────────────────────────────────────────── -->
    <div v-if="loading" class="payments-list">
      <div v-for="i in 5" :key="i" class="payment-card payment-card--skeleton">
        <div class="skeleton-badge" />
        <div class="skeleton-block" style="width: 60%; height: 18px; margin-bottom: 6px;" />
        <div class="skeleton-block" style="width: 40%; height: 14px;" />
        <div class="skeleton-block skeleton-amount" />
      </div>
    </div>

    <!-- ── Liste des paiements ───────────────────────────────────────────── -->
    <div v-else-if="payments.length > 0" class="payments-list">
      <div
        v-for="payment in payments"
        :key="payment.id"
        class="payment-card"
        :style="{ '--accent': payment.product.accentColor || '#004B9C' }"
      >
        <!-- Barre colorée gauche -->
        <div class="payment-accent" />

        <!-- Contenu principal -->
        <div class="payment-content">
          <div class="payment-top">
            <div class="payment-info">
              <div class="payment-product">
                <span class="product-badge" :style="{ background: (payment.product.accentColor || '#004B9C') + '1A', color: payment.product.accentColor || '#004B9C' }">
                  {{ payment.product.name }}
                </span>
                <span class="payment-formula">{{ payment.formula.name }}</span>
              </div>
              <p class="payment-contract">
                <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                {{ payment.contractNumber || '—' }}
              </p>
            </div>
            <div class="payment-amount-block">
              <span class="payment-amount">{{ formatCFA(payment.premiumPaid) }}</span>
              <span class="payment-freq" v-if="payment.premiumFrequency">/ {{ FREQ_LABELS[payment.premiumFrequency] ?? payment.premiumFrequency }}</span>
            </div>
          </div>

          <div class="payment-meta">
            <span class="meta-chip">
              <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                <line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/>
                <line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              {{ formatDate(payment.paidAt) }}
            </span>

            <span v-if="payment.waveTransactionId" class="meta-chip meta-chip--wave">
              <svg class="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
              Wave · {{ payment.waveTransactionId }}
            </span>

            <span class="status-chip" :class="waveStatusClass(payment.waveStatus)">
              {{ waveStatusLabel(payment.waveStatus) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- ── État vide ─────────────────────────────────────────────────────── -->
    <div v-else class="empty-state">
      <div class="empty-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
          <line x1="1" y1="10" x2="23" y2="10"/>
        </svg>
      </div>
      <h3>Aucun paiement enregistré</h3>
      <p>Vos transactions Wave apparaîtront ici après souscription.</p>
    </div>

    <!-- ── Pagination ─────────────────────────────────────────────────────── -->
    <div v-if="meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="meta.page <= 1" @click="goToPage(meta.page - 1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
      </button>
      <span class="page-info">Page {{ meta.page }} / {{ meta.totalPages }}</span>
      <button class="page-btn" :disabled="meta.page >= meta.totalPages" @click="goToPage(meta.page + 1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { clientService, type ClientPayment, type PaymentSummary } from '@/services/client.service';

// ── Config ────────────────────────────────────────────────────────────────────

const FREQ_LABELS: Record<string, string> = {
  MONTHLY: 'mois',
  QUARTERLY: 'trimestre',
  SEMI_ANNUAL: 'semestre',
  ANNUAL: 'an',
};

// ── State ─────────────────────────────────────────────────────────────────────

const payments  = ref<ClientPayment[]>([]);
const summary   = ref<PaymentSummary>({ totalPaid: 0, transactionCount: 0 });
const meta      = ref({ total: 0, page: 1, limit: 10, totalPages: 1 });
const loading   = ref(true);
const error     = ref('');

// ── Data loading ──────────────────────────────────────────────────────────────

async function loadPayments(page = 1) {
  loading.value = true;
  error.value = '';
  try {
    const res = await clientService.getPayments({ page, limit: 10 });
    payments.value  = res.data;
    meta.value      = res.meta;
    summary.value   = res.summary;
  } catch {
    error.value = 'Impossible de charger vos paiements. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
}

function goToPage(page: number) {
  loadPayments(page);
}

onMounted(() => loadPayments());

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCFA(amount: number | null): string {
  if (amount == null) return '—';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(amount);
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(dateStr));
}

function waveStatusLabel(status: string | null): string {
  const map: Record<string, string> = {
    SUCCESS: 'Succès',
    FAILED: 'Échoué',
    PENDING: 'En attente',
    CANCELLED: 'Annulé',
  };
  return status ? (map[status] ?? status) : 'Non renseigné';
}

function waveStatusClass(status: string | null): string {
  const map: Record<string, string> = {
    SUCCESS: 'status--success',
    FAILED: 'status--failed',
    PENDING: 'status--pending',
    CANCELLED: 'status--cancelled',
  };
  return status ? (map[status] ?? 'status--default') : 'status--default';
}
</script>

<style scoped>
.payments-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ── Bannière récapitulatif ─────────────────────────────────────────────────── */
.summary-banner {
  display: flex;
  align-items: center;
  gap: 0;
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  border-radius: 16px;
  padding: 28px 36px;
  color: #fff;
}

.summary-item {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.summary-divider {
  width: 1px;
  height: 56px;
  background: rgba(255, 255, 255, 0.3);
  margin: 0 24px;
  flex-shrink: 0;
}

.summary-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.summary-icon svg {
  width: 24px;
  height: 24px;
  stroke: #fff;
}

.summary-icon--teal {
  background: rgba(32, 220, 180, 0.3);
}

.summary-icon--purple {
  background: rgba(162, 89, 255, 0.3);
}

.summary-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.summary-value {
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  line-height: 1.2;
}

.summary-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
}

.skeleton-text {
  background: rgba(255, 255, 255, 0.25);
  border-radius: 6px;
  display: inline-block;
  animation: shimmer 1.5s infinite;
}

/* ── Erreur ─────────────────────────────────────────────────────────────────── */
.error-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #fef2f2;
  color: #dc2626;
  border: 1px solid #fecaca;
  border-radius: 10px;
  padding: 14px 18px;
  font-size: 14px;
}

.error-banner svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

/* ── Liste ──────────────────────────────────────────────────────────────────── */
.payments-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-card {
  position: relative;
  display: flex;
  align-items: stretch;
  background: #fff;
  border-radius: 14px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
  transition: box-shadow 0.2s, transform 0.2s;
}

.payment-card:hover {
  box-shadow: 0 4px 20px rgba(0, 75, 156, 0.1);
  transform: translateY(-1px);
}

.payment-accent {
  width: 5px;
  background: var(--accent, #004B9C);
  flex-shrink: 0;
}

.payment-content {
  flex: 1;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.payment-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.payment-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.payment-product {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.product-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.payment-formula {
  font-size: 13px;
  color: #6b7280;
}

.payment-contract {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: #374151;
  margin: 0;
}

.payment-amount-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  flex-shrink: 0;
}

.payment-amount {
  font-size: 20px;
  font-weight: 700;
  color: #004B9C;
}

.payment-freq {
  font-size: 12px;
  color: #9ca3af;
}

.payment-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.meta-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  color: #6b7280;
  background: #f3f4f6;
  padding: 4px 10px;
  border-radius: 20px;
}

.meta-chip--wave {
  background: #e0f2fe;
  color: #0284c7;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
}

.status--success  { background: #d1fae5; color: #065f46; }
.status--failed   { background: #fee2e2; color: #991b1b; }
.status--pending  { background: #fef3c7; color: #92400e; }
.status--cancelled { background: #f3f4f6; color: #6b7280; }
.status--default  { background: #f3f4f6; color: #6b7280; }

.icon-sm {
  width: 13px;
  height: 13px;
  flex-shrink: 0;
}

/* ── Skeleton ───────────────────────────────────────────────────────────────── */
.payment-card--skeleton {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: default;
}

.payment-card--skeleton:hover {
  box-shadow: none;
  transform: none;
}

.skeleton-badge {
  width: 100px;
  height: 22px;
  background: #e5e7eb;
  border-radius: 20px;
  animation: shimmer 1.5s infinite;
}

.skeleton-block {
  background: #e5e7eb;
  border-radius: 6px;
  animation: shimmer 1.5s infinite;
}

.skeleton-amount {
  width: 120px;
  height: 28px;
  align-self: flex-end;
}

@keyframes shimmer {
  0%   { opacity: 1; }
  50%  { opacity: 0.5; }
  100% { opacity: 1; }
}

/* ── État vide ──────────────────────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  text-align: center;
  color: #9ca3af;
  background: #fff;
  border-radius: 14px;
  border: 1px dashed #d1d5db;
}

.empty-icon {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.empty-icon svg {
  width: 36px;
  height: 36px;
  stroke: #9ca3af;
}

.empty-state h3 {
  font-size: 17px;
  font-weight: 600;
  color: #374151;
  margin: 0 0 8px;
}

.empty-state p {
  font-size: 14px;
  margin: 0;
  max-width: 300px;
}

/* ── Pagination ─────────────────────────────────────────────────────────────── */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.page-btn {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}

.page-btn:hover:not(:disabled) {
  background: #f0f6ff;
  border-color: #004B9C;
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-btn svg {
  width: 18px;
  height: 18px;
  stroke: #374151;
}

.page-info {
  font-size: 14px;
  color: #6b7280;
}

/* ── Responsive ─────────────────────────────────────────────────────────────── */
@media (max-width: 640px) {
  .summary-banner {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 24px;
  }

  .summary-divider {
    width: 100%;
    height: 1px;
    margin: 0;
  }

  .payment-top {
    flex-direction: column;
  }

  .payment-amount-block {
    align-items: flex-start;
  }
}
</style>
