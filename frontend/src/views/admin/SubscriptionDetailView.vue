<template>
  <div class="sub-detail">
    <!-- Retour -->
    <RouterLink to="/admin/subscriptions" class="back-link">← Retour aux souscriptions</RouterLink>

    <div v-if="loading" class="loading-state">
      <div class="loader" />
      <p>Chargement du dossier…</p>
    </div>

    <template v-else-if="sub">
      <!-- En-tête dossier -->
      <div class="detail-header">
        <div class="header-left">
          <span class="product-badge" :style="{ '--color': sub.product.accentColor }">
            {{ sub.product.name }}
          </span>
          <h1>{{ sub.subscriberName }}</h1>
          <p class="contract-ref">
            <span v-if="sub.contractNumber">Contrat : {{ sub.contractNumber }}</span>
            <span v-else>ID : {{ sub.id }}</span>
          </p>
        </div>
        <div class="header-right">
          <span class="status-badge" :class="`status--${sub.status.toLowerCase()}`">
            {{ statusLabel(sub.status) }}
          </span>
          <div class="status-actions">
            <select v-model="newStatus" class="status-select">
              <option value="">Changer le statut…</option>
              <option v-for="s in STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
            </select>
            <button class="btn-primary" :disabled="!newStatus || saving" @click="changeStatus">
              {{ saving ? 'Enregistrement…' : 'Appliquer' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Grille infos -->
      <div class="info-grid">
        <!-- Souscripteur -->
        <div class="info-card">
          <h3>Souscripteur</h3>
          <dl>
            <div class="dl-row"><dt>Nom</dt><dd>{{ sub.subscriberName }}</dd></div>
            <div class="dl-row"><dt>Téléphone</dt><dd>{{ sub.subscriberPhone }}</dd></div>
          </dl>
        </div>

        <!-- Assuré -->
        <div class="info-card">
          <h3>Assuré</h3>
          <dl>
            <div class="dl-row"><dt>Nom</dt><dd>{{ sub.insuredName }}</dd></div>
            <div class="dl-row"><dt>Téléphone</dt><dd>{{ sub.insuredPhone }}</dd></div>
            <div class="dl-row"><dt>Date naissance</dt><dd>{{ formatDate(sub.insuredBirthDate) }}</dd></div>
            <div class="dl-row"><dt>N° CNI</dt><dd>{{ sub.insuredCniNumber }}</dd></div>
            <div class="dl-row"><dt>Activité</dt><dd>{{ sub.activityType }}</dd></div>
            <div class="dl-row" v-if="sub.activityClass"><dt>Classe</dt><dd>{{ sub.activityClass }}</dd></div>
          </dl>
        </div>

        <!-- Bénéficiaire -->
        <div class="info-card">
          <h3>Bénéficiaire</h3>
          <dl>
            <div class="dl-row"><dt>Nom</dt><dd>{{ sub.beneficiaryName }}</dd></div>
            <div class="dl-row"><dt>Téléphone</dt><dd>{{ sub.beneficiaryPhone }}</dd></div>
          </dl>
        </div>

        <!-- Formule & Paiement -->
        <div class="info-card">
          <h3>Formule & Paiement</h3>
          <dl>
            <div class="dl-row"><dt>Formule</dt><dd>{{ sub.formula.name }}</dd></div>
            <div class="dl-row"><dt>Version</dt><dd>v{{ sub.formulaVersion }}</dd></div>
            <div class="dl-row" v-if="sub.premiumPaid">
              <dt>Prime payée</dt>
              <dd>{{ formatAmount(sub.premiumPaid) }} FCFA</dd>
            </div>
            <div class="dl-row" v-if="sub.paidAt"><dt>Payé le</dt><dd>{{ formatDate(sub.paidAt) }}</dd></div>
            <div class="dl-row" v-if="sub.waveTransactionId">
              <dt>Transaction Wave</dt><dd>{{ sub.waveTransactionId }}</dd>
            </div>
            <div class="dl-row" v-if="sub.waveStatus"><dt>Statut Wave</dt><dd>{{ sub.waveStatus }}</dd></div>
          </dl>
        </div>

        <!-- Contrat -->
        <div class="info-card" v-if="sub.contractNumber">
          <h3>Contrat</h3>
          <dl>
            <div class="dl-row"><dt>Numéro</dt><dd>{{ sub.contractNumber }}</dd></div>
            <div class="dl-row" v-if="sub.startDate"><dt>Début</dt><dd>{{ formatDate(sub.startDate) }}</dd></div>
            <div class="dl-row" v-if="sub.endDate"><dt>Fin</dt><dd>{{ formatDate(sub.endDate) }}</dd></div>
          </dl>
          <button class="btn-download" :disabled="pdfLoading" @click="downloadPdf" type="button">
            <span v-if="pdfLoading" class="pdf-spin"></span>
            {{ pdfLoading ? 'Génération…' : '⬇ Télécharger le contrat PDF' }}
          </button>
        </div>

        <!-- Éligibilité -->
        <div class="info-card">
          <h3>Éligibilité</h3>
          <dl>
            <div class="dl-row">
              <dt>Résultat</dt>
              <dd>
                <span v-if="sub.isEligible === true" class="eligible-yes">Éligible</span>
                <span v-else-if="sub.isEligible === false" class="eligible-no">Non éligible</span>
                <span v-else class="cell-empty">Non évalué</span>
              </dd>
            </div>
            <div class="dl-row" v-if="sub.eligibilityReason">
              <dt>Motif</dt><dd>{{ sub.eligibilityReason }}</dd>
            </div>
          </dl>
        </div>

        <!-- Client -->
        <div class="info-card" v-if="sub.client">
          <h3>Client</h3>
          <dl>
            <div class="dl-row"><dt>Username</dt><dd>{{ sub.client.username }}</dd></div>
            <div class="dl-row"><dt>Nom</dt><dd>{{ sub.client.fullName }}</dd></div>
            <div class="dl-row"><dt>Téléphone</dt><dd>{{ sub.client.phone }}</dd></div>
            <div class="dl-row" v-if="sub.client.email"><dt>Email</dt><dd>{{ sub.client.email }}</dd></div>
          </dl>
        </div>
      </div>
    </template>

    <div v-else class="error-state">
      <p>Souscription introuvable.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { adminService, type Subscription, type SubscriptionStatus } from '@/services/admin.service';
import api from '@/services/api';

const STATUSES: { value: SubscriptionStatus; label: string }[] = [
  { value: 'DRAFT', label: 'Brouillon' },
  { value: 'PENDING_PAYMENT', label: 'En attente de paiement' },
  { value: 'NOT_ELIGIBLE', label: 'Non éligible' },
  { value: 'ACTIVE', label: 'Actif' },
  { value: 'SUSPENDED', label: 'Suspendu' },
  { value: 'EXPIRED', label: 'Expiré' },
  { value: 'CANCELLED', label: 'Résilié' },
];
const STATUS_LABELS: Record<string, string> = Object.fromEntries(STATUSES.map((s) => [s.value, s.label]));

const route = useRoute();
const loading = ref(true);
const saving = ref(false);
const sub = ref<Subscription | null>(null);
const newStatus = ref<SubscriptionStatus | ''>('');
const pdfLoading = ref(false);

const statusLabel = (s: string) => STATUS_LABELS[s] ?? s;

const formatDate = (d: string | null) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—';

const formatAmount = (a: string | null) =>
  a ? parseInt(a).toLocaleString('fr-FR') : '—';

const loadSub = async () => {
  loading.value = true;
  try {
    const res = await adminService.getSubscription(route.params.id as string);
    sub.value = res.data;
  } finally {
    loading.value = false;
  }
};

const downloadPdf = async () => {
  if (!sub.value) return;
  pdfLoading.value = true;
  try {
    const blob = await api.get(`/admin/subscriptions/${sub.value.id}/contract-pdf`, { responseType: 'blob' }) as unknown as Blob;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contrat-${sub.value.contractNumber ?? sub.value.id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    alert('Impossible de générer le contrat PDF.');
  } finally {
    pdfLoading.value = false;
  }
};

const changeStatus = async () => {
  if (!newStatus.value || !sub.value) return;
  saving.value = true;
  try {
    const res = await adminService.updateSubscriptionStatus(sub.value.id, newStatus.value);
    sub.value = { ...sub.value, status: res.data.status };
    newStatus.value = '';
  } finally {
    saving.value = false;
  }
};

onMounted(loadSub);
</script>

<style scoped>
.sub-detail { display: grid; gap: var(--space-6); }

.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-primary);
  text-decoration: none;
}
.back-link:hover { text-decoration: underline; }

.loading-state, .error-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: var(--space-12);
  color: var(--color-text-secondary);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
}

.loader {
  width: 24px; height: 24px;
  border: 3px solid rgba(0,0,0,0.1);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.detail-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-6);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  flex-wrap: wrap;
}

.header-left { display: flex; flex-direction: column; gap: var(--space-2); }

h1 { margin: 0; font-size: clamp(1.5rem, 2vw, 2rem); color: var(--color-text); }
.contract-ref { margin: 0; font-size: var(--text-sm); color: var(--color-text-secondary); }

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--space-3);
}

.status-actions {
  display: flex;
  gap: var(--space-2);
  align-items: center;
}

.status-select {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
}

.btn-primary {
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
}
.btn-primary:hover:not(:disabled) { opacity: 0.9; }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.product-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: var(--radius-full);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  background: color-mix(in srgb, var(--color) 12%, transparent);
  color: var(--color);
  width: fit-content;
}

.status-badge {
  display: inline-flex;
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
}
.status--active          { background: #d1fae5; color: #065f46; }
.status--draft           { background: #f3f4f6; color: #6b7280; }
.status--pending_payment { background: #fef3c7; color: #92400e; }
.status--not_eligible    { background: #fee2e2; color: #991b1b; }
.status--suspended       { background: #fef3c7; color: #92400e; }
.status--expired         { background: #e5e7eb; color: #374151; }
.status--cancelled       { background: #fee2e2; color: #991b1b; }

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--space-4);
}

.info-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.info-card h3 {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

dl { margin: 0; display: flex; flex-direction: column; gap: var(--space-2); }

.dl-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-3);
  font-size: var(--text-sm);
}

dt { color: var(--color-text-secondary); flex-shrink: 0; }
dd { margin: 0; color: var(--color-text); font-weight: var(--font-medium); text-align: right; }

.cell-empty { color: var(--color-text-secondary); }
.eligible-yes { color: #065f46; font-weight: var(--font-semibold); }
.eligible-no  { color: #991b1b; font-weight: var(--font-semibold); }

.btn-download {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  cursor: pointer;
  margin-top: var(--space-3);
  transition: opacity var(--transition-fast);
  width: 100%;
  justify-content: center;
}
.btn-download:hover:not(:disabled) { opacity: 0.85; }
.btn-download:disabled { opacity: 0.5; cursor: not-allowed; }

.pdf-spin {
  display: inline-block;
  width: 13px; height: 13px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
</style>
