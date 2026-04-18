<template>
  <div class="reports-view">
    <div class="page-header">
      <div>
        <h1>Rapports & Statistiques</h1>
        <p class="subtitle">Vue d'ensemble des activités du mois en cours et tendances.</p>
      </div>
      <button class="btn-ghost" @click="loadData">Actualiser</button>
    </div>

    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement des données…</p>
    </div>

    <template v-else-if="data">
      <!-- KPIs Souscriptions -->
      <section class="kpi-section">
        <h2 class="section-title">Souscriptions</h2>
        <div class="kpi-grid">
          <div class="kpi-card kpi-card--blue">
            <p class="kpi-label">Total</p>
            <strong class="kpi-value">{{ data.subscriptions.total }}</strong>
          </div>
          <div class="kpi-card kpi-card--green">
            <p class="kpi-label">Actives</p>
            <strong class="kpi-value">{{ data.subscriptions.active }}</strong>
          </div>
          <div class="kpi-card kpi-card--orange">
            <p class="kpi-label">Ce mois</p>
            <strong class="kpi-value">{{ data.subscriptions.thisMonth }}</strong>
            <p class="kpi-compare" :class="compareClass(data.subscriptions.thisMonth, data.subscriptions.prevMonth)">
              {{ compareText(data.subscriptions.thisMonth, data.subscriptions.prevMonth) }}
            </p>
          </div>
          <div class="kpi-card kpi-card--gray">
            <p class="kpi-label">Mois précédent</p>
            <strong class="kpi-value">{{ data.subscriptions.prevMonth }}</strong>
          </div>
        </div>
      </section>

      <!-- KPIs Sinistres -->
      <section class="kpi-section">
        <h2 class="section-title">Sinistres</h2>
        <div class="kpi-grid">
          <div class="kpi-card kpi-card--red">
            <p class="kpi-label">Total</p>
            <strong class="kpi-value">{{ data.claims.total }}</strong>
          </div>
          <div class="kpi-card kpi-card--yellow">
            <p class="kpi-label">En cours</p>
            <strong class="kpi-value">{{ data.claims.open }}</strong>
          </div>
          <div class="kpi-card kpi-card--orange">
            <p class="kpi-label">Ce mois</p>
            <strong class="kpi-value">{{ data.claims.thisMonth }}</strong>
            <p class="kpi-compare" :class="compareClass(data.claims.thisMonth, data.claims.prevMonth)">
              {{ compareText(data.claims.thisMonth, data.claims.prevMonth) }}
            </p>
          </div>
          <div class="kpi-card kpi-card--gray">
            <p class="kpi-label">Mois précédent</p>
            <strong class="kpi-value">{{ data.claims.prevMonth }}</strong>
          </div>
        </div>
      </section>

      <!-- KPIs Clients -->
      <section class="kpi-section">
        <h2 class="section-title">Clients</h2>
        <div class="kpi-grid kpi-grid--small">
          <div class="kpi-card kpi-card--purple">
            <p class="kpi-label">Total clients</p>
            <strong class="kpi-value">{{ data.clients.total }}</strong>
          </div>
          <div class="kpi-card kpi-card--orange">
            <p class="kpi-label">Nouveaux ce mois</p>
            <strong class="kpi-value">{{ data.clients.thisMonth }}</strong>
          </div>
        </div>
      </section>

      <!-- Répartition par statut -->
      <div class="charts-grid">
        <!-- Souscriptions par statut -->
        <div class="chart-card">
          <h3>Souscriptions par statut</h3>
          <div class="bar-list">
            <div
              v-for="item in data.subscriptions.byStatus"
              :key="item.status"
              class="bar-row"
            >
              <div class="bar-label-row">
                <span class="bar-label">{{ subStatusLabel(item.status) }}</span>
                <span class="bar-count">{{ item.count }}</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill bar-fill--sub"
                  :style="{ width: barPct(item.count, data.subscriptions.total) }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Sinistres par statut -->
        <div class="chart-card">
          <h3>Sinistres par statut</h3>
          <div class="bar-list">
            <div
              v-for="item in data.claims.byStatus"
              :key="item.status"
              class="bar-row"
            >
              <div class="bar-label-row">
                <span class="bar-label">{{ claimStatusLabel(item.status) }}</span>
                <span class="bar-count">{{ item.count }}</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill bar-fill--claim"
                  :style="{ width: barPct(item.count, data.claims.total) }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Souscriptions par produit -->
        <div class="chart-card chart-card--wide">
          <h3>Souscriptions par produit</h3>
          <div class="bar-list">
            <div
              v-for="item in data.subscriptionsByProduct"
              :key="item.productId"
              class="bar-row"
            >
              <div class="bar-label-row">
                <span class="bar-label">{{ item.productName }}</span>
                <span class="bar-count">{{ item.count }}</span>
              </div>
              <div class="bar-track">
                <div
                  class="bar-fill"
                  :style="{
                    width: barPct(item.count, data.subscriptions.total),
                    background: item.accentColor
                  }"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { adminService } from '@/services/admin.service';

interface ReportData {
  subscriptions: {
    total: number;
    active: number;
    thisMonth: number;
    prevMonth: number;
    byStatus: Array<{ status: string; count: number }>;
  };
  claims: {
    total: number;
    open: number;
    thisMonth: number;
    prevMonth: number;
    byStatus: Array<{ status: string; count: number }>;
  };
  clients: { total: number; thisMonth: number };
  subscriptionsByProduct: Array<{
    productId: string;
    productName: string;
    accentColor: string;
    count: number;
  }>;
}

const loading = ref(false);
const data = ref<ReportData | null>(null);

const SUB_STATUSES: Record<string, string> = {
  DRAFT: 'Brouillon', PENDING_PAYMENT: 'En attente paiement',
  NOT_ELIGIBLE: 'Non éligible', ACTIVE: 'Actif',
  SUSPENDED: 'Suspendu', EXPIRED: 'Expiré', CANCELLED: 'Résilié',
};
const CLAIM_STATUSES: Record<string, string> = {
  DECLARED: 'Déclaré', UNDER_REVIEW: 'En vérification',
  MISSING_DOCUMENTS: 'Pièces manquantes', VALIDATED: 'Validé',
  REJECTED: 'Refusé', COMPENSATED: 'Indemnisé',
};

const subStatusLabel = (s: string) => SUB_STATUSES[s] ?? s;
const claimStatusLabel = (s: string) => CLAIM_STATUSES[s] ?? s;

const barPct = (count: number, total: number) => {
  if (!total) return '0%';
  return `${Math.round((count / total) * 100)}%`;
};

const compareClass = (current: number, prev: number) => {
  if (current > prev) return 'trend-up';
  if (current < prev) return 'trend-down';
  return 'trend-neutral';
};

const compareText = (current: number, prev: number) => {
  if (!prev) return current > 0 ? '+100%' : '—';
  const pct = Math.round(((current - prev) / prev) * 100);
  return pct > 0 ? `+${pct}% vs mois dernier` : `${pct}% vs mois dernier`;
};

const loadData = async () => {
  loading.value = true;
  try {
    const res = await adminService.getReportsOverview();
    data.value = res.data as ReportData;
  } finally {
    loading.value = false;
  }
};

onMounted(loadData);
</script>

<style scoped>
.reports-view { display: grid; gap: var(--space-6); }

.page-header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4); }
h1 { margin: 0; font-size: clamp(1.5rem, 2vw, 2rem); color: var(--color-text); }
.subtitle { margin-top: var(--space-1); color: var(--color-text-secondary); font-size: var(--text-sm); }

.loading-state {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: var(--space-12);
  color: var(--color-text-secondary);
}
.loader {
  width: 24px; height: 24px;
  border: 3px solid rgba(0,0,0,0.1);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.kpi-section { display: flex; flex-direction: column; gap: var(--space-3); }
.section-title { margin: 0; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.06em; }

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--space-3);
}
.kpi-grid--small { grid-template-columns: repeat(auto-fit, minmax(200px, 240px)); }

.kpi-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-5);
  display: flex; flex-direction: column; gap: var(--space-1);
  border-left: 4px solid currentColor;
}

.kpi-card--blue   { color: #2563eb; }
.kpi-card--green  { color: #059669; }
.kpi-card--orange { color: #d97706; }
.kpi-card--gray   { color: #6b7280; }
.kpi-card--red    { color: #dc2626; }
.kpi-card--yellow { color: #d97706; }
.kpi-card--purple { color: #7c3aed; }

.kpi-label { margin: 0; font-size: var(--text-xs); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.06em; }
.kpi-value { font-size: 2rem; color: var(--color-text); margin: 0; }
.kpi-compare { margin: 0; font-size: var(--text-xs); }
.trend-up   { color: #059669; }
.trend-down { color: #dc2626; }
.trend-neutral { color: var(--color-text-secondary); }

.btn-ghost {
  padding: var(--space-2) var(--space-4);
  background: transparent; border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); color: var(--color-text); cursor: pointer;
}
.btn-ghost:hover { background: var(--color-bg); }

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-4);
}

.chart-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  display: flex; flex-direction: column; gap: var(--space-4);
}
.chart-card--wide { grid-column: 1 / -1; }

.chart-card h3 { margin: 0; font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }

.bar-list { display: flex; flex-direction: column; gap: var(--space-3); }

.bar-row { display: flex; flex-direction: column; gap: var(--space-1); }

.bar-label-row { display: flex; justify-content: space-between; align-items: center; }
.bar-label { font-size: var(--text-xs); color: var(--color-text-secondary); }
.bar-count { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text); }

.bar-track {
  height: 8px;
  background: var(--color-bg);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.4s ease;
}
.bar-fill--sub   { background: #2563eb; }
.bar-fill--claim { background: #dc2626; }
</style>
