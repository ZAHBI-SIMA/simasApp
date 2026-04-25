<template>
  <div class="detail-view">
    <div v-if="loading" class="page-loading"><div class="loader-spin"></div><span>Chargement…</span></div>

    <template v-else-if="sub">
      <!-- Retour + statut -->
      <div class="detail-top">
        <RouterLink to="/gestionnaire/souscriptions" class="btn-back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Retour
        </RouterLink>
        <span class="status-badge" :class="sub.contractNumber ? 'status-badge--issued' : 'status-badge--pending'">
          {{ sub.contractNumber ? 'Contrat émis' : 'En attente de contrat' }}
        </span>
      </div>

      <div class="detail-grid">
        <!-- Colonne gauche : infos -->
        <div class="detail-sections">
          <!-- Produit + formule -->
          <div class="info-card">
            <h3 class="card-title">Produit souscrit</h3>
            <div class="info-row">
              <span class="info-label">Produit</span>
              <span class="info-value">{{ sub.product.name }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Formule</span>
              <span class="info-value">{{ sub.formula.name }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Couverture</span>
              <span class="info-value">{{ coverageLabel(sub.coverageType) }}</span>
            </div>
            <div class="info-row" v-if="sub.formula.coverageRate">
              <span class="info-label">Taux remboursement</span>
              <span class="info-value">{{ sub.formula.coverageRate }}%</span>
            </div>
            <div class="info-row">
              <span class="info-label">Prime payée</span>
              <span class="info-value info-value--strong">{{ formatAmount(sub.premiumPaid) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date de paiement</span>
              <span class="info-value">{{ sub.paidAt ? formatDate(sub.paidAt) : '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date de souscription</span>
              <span class="info-value">{{ formatDate(sub.createdAt) }}</span>
            </div>
          </div>

          <!-- Souscripteur -->
          <div class="info-card">
            <h3 class="card-title">Souscripteur</h3>
            <div class="info-row">
              <span class="info-label">Nom complet</span>
              <span class="info-value">{{ sub.subscriberName }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Téléphone</span>
              <span class="info-value">{{ sub.subscriberPhone }}</span>
            </div>
            <div class="info-row" v-if="sub.client">
              <span class="info-label">Email</span>
              <span class="info-value">{{ sub.client.email ?? '—' }}</span>
            </div>
          </div>

          <!-- Assurés -->
          <div class="info-card" v-if="sub.healthInsuredPersons?.length">
            <h3 class="card-title">Personnes assurées ({{ sub.healthInsuredPersons.length }})</h3>
            <div
              v-for="(person, idx) in sub.healthInsuredPersons"
              :key="idx"
              class="person-card"
            >
              <div class="person-header">
                <span class="person-type">{{ personTypeLabel(person.type) }}</span>
                <span class="person-name">{{ person.name }}</span>
              </div>
              <div class="person-details">
                <span v-if="person.birthDate">Né(e) le {{ formatDate(person.birthDate) }}</span>
                <span v-if="person.gender">· {{ person.gender }}</span>
                <span v-if="person.phone">· {{ person.phone }}</span>
                <span v-if="person.profession">· {{ person.profession }}</span>
              </div>
            </div>
          </div>

          <!-- Contrat déjà émis -->
          <div class="info-card info-card--success" v-if="sub.contractNumber">
            <h3 class="card-title">Contrat émis</h3>
            <div class="info-row">
              <span class="info-label">N° de police</span>
              <span class="info-value info-value--police">{{ sub.contractNumber }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Début</span>
              <span class="info-value">{{ sub.startDate ? formatDate(sub.startDate) : '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Fin</span>
              <span class="info-value">{{ sub.endDate ? formatDate(sub.endDate) : '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Émis le</span>
              <span class="info-value">{{ formatDate(sub.updatedAt) }}</span>
            </div>
            <p class="success-notice">Le client peut désormais consulter son contrat dans son espace.</p>
          </div>
        </div>

        <!-- Colonne droite : formulaire émission -->
        <div class="issue-panel" v-if="!sub.contractNumber">
          <div class="issue-card">
            <h3 class="card-title">Émettre le contrat</h3>
            <p class="issue-desc">
              Renseignez les dates de validité pour générer le numéro de police et
              rendre le contrat visible au client.
            </p>

            <form @submit.prevent="handleIssue" class="issue-form">
              <div class="form-group">
                <label class="form-label">N° de police <span class="hint">(optionnel — auto si vide)</span></label>
                <input
                  v-model="form.policeNumber"
                  type="text"
                  class="form-input"
                  placeholder="RELAX-2025-00001"
                />
              </div>

              <div class="form-group">
                <label class="form-label">Date de début <span class="req">*</span></label>
                <input
                  v-model="form.startDate"
                  type="date"
                  class="form-input"
                  required
                  @change="autoEndDate"
                />
              </div>

              <div class="form-group">
                <label class="form-label">Date de fin <span class="req">*</span></label>
                <input
                  v-model="form.endDate"
                  type="date"
                  class="form-input"
                  required
                  :min="form.startDate"
                />
              </div>

              <p v-if="issueError" class="form-error">{{ issueError }}</p>

              <button type="submit" class="btn-issue" :disabled="issuing">
                <svg v-if="issuing" class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                  <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
                </svg>
                {{ issuing ? 'Émission en cours…' : 'Émettre le contrat' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="page-error">
      <p>Souscription introuvable.</p>
      <RouterLink to="/gestionnaire/souscriptions" class="btn-back">Retour à la liste</RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { gestionnaireService, type HealthSubscription, type HealthPerson } from '@/services/gestionnaire.service';

const route = useRoute();
const router = useRouter();

const sub = ref<HealthSubscription | null>(null);
const loading = ref(false);
const issuing = ref(false);
const issueError = ref('');

const form = ref({
  policeNumber: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: '',
});

// Auto-calcul fin = début + 1 an
const autoEndDate = () => {
  if (!form.value.startDate) return;
  const d = new Date(form.value.startDate);
  d.setFullYear(d.getFullYear() + 1);
  d.setDate(d.getDate() - 1);
  form.value.endDate = d.toISOString().split('T')[0];
};

const coverageLabel = (type: string | null) => {
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const personTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    principal: 'Assuré principal', conjoint: 'Conjoint(e)', enfant: 'Enfant',
    parent: 'Parent', autre: 'Autre',
  };
  return map[type] ?? type;
};

const formatAmount = (amount: string | null) =>
  amount ? `${Number(amount).toLocaleString('fr-FR')} FCFA` : '—';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

const handleIssue = async () => {
  issueError.value = '';
  if (!form.value.startDate || !form.value.endDate) {
    issueError.value = 'Les dates de début et de fin sont requises.';
    return;
  }
  issuing.value = true;
  try {
    const res: any = await gestionnaireService.issueContract(route.params.id as string, {
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      policeNumber: form.value.policeNumber || undefined,
    });
    sub.value = res.data;
  } catch (err: any) {
    issueError.value = err.message || 'Une erreur est survenue.';
  } finally {
    issuing.value = false;
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    const res: any = await gestionnaireService.getSubscription(route.params.id as string);
    sub.value = res.data;
    // Pré-calculer la date de fin
    autoEndDate();
  } catch {
    sub.value = null;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.detail-view { display: flex; flex-direction: column; gap: var(--space-6); }

.detail-top { display: flex; align-items: center; gap: var(--space-4); }

.btn-back {
  display: inline-flex; align-items: center; gap: var(--space-2);
  color: var(--color-text-muted); font-size: var(--text-sm); font-weight: var(--font-medium);
  text-decoration: none; transition: color var(--transition-fast);
}
.btn-back:hover { color: var(--color-primary); }

.status-badge {
  display: inline-flex; align-items: center;
  padding: 4px 14px; border-radius: 999px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.status-badge--pending { background: rgba(245,158,11,0.1); color: #D97706; border: 1px solid rgba(245,158,11,0.3); }
.status-badge--issued { background: rgba(16,185,129,0.1); color: #059669; border: 1px solid rgba(16,185,129,0.3); }

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: var(--space-6);
  align-items: start;
}

@media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }

.detail-sections { display: flex; flex-direction: column; gap: var(--space-4); }

.info-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  box-shadow: var(--shadow-sm);
}

.info-card--success { border-color: rgba(16,185,129,0.3); background: rgba(16,185,129,0.03); }

.card-title {
  font-size: var(--text-base); font-weight: var(--font-semibold);
  color: var(--color-text); margin: 0 0 var(--space-4) 0;
  padding-bottom: var(--space-3); border-bottom: 1px solid var(--color-border);
}

.info-row {
  display: flex; align-items: baseline; justify-content: space-between;
  gap: var(--space-4); padding: var(--space-2) 0;
  border-bottom: 1px solid rgba(0,0,0,0.04);
}
.info-row:last-of-type { border-bottom: none; }

.info-label { font-size: var(--text-sm); color: var(--color-text-muted); flex-shrink: 0; }
.info-value { font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text); text-align: right; }
.info-value--strong { font-weight: var(--font-bold); color: var(--color-primary); font-size: var(--text-base); }
.info-value--police { font-family: monospace; font-size: var(--text-base); font-weight: var(--font-bold); color: #059669; }

.person-card {
  border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4); margin-bottom: var(--space-2);
}
.person-card:last-child { margin-bottom: 0; }

.person-header { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-1); }

.person-type {
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: #004B9C; background: rgba(0,75,156,0.1);
  padding: 2px 8px; border-radius: 999px; text-transform: capitalize;
}

.person-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }

.person-details { font-size: var(--text-xs); color: var(--color-text-muted); }

.success-notice {
  margin: var(--space-4) 0 0 0;
  font-size: var(--text-sm); color: #059669;
  background: rgba(16,185,129,0.08);
  padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg);
}

/* Issue panel */
.issue-card {
  background: var(--color-surface); border: 2px solid var(--color-primary);
  border-radius: var(--radius-xl); padding: var(--space-6);
  box-shadow: 0 4px 20px rgba(0,75,156,0.1); position: sticky; top: 90px;
}

.issue-desc {
  font-size: var(--text-sm); color: var(--color-text-muted);
  margin: 0 0 var(--space-5) 0; line-height: 1.6;
}

.issue-form { display: flex; flex-direction: column; gap: var(--space-4); }

.form-group { display: flex; flex-direction: column; gap: var(--space-2); }

.form-label {
  font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text);
}

.hint { font-weight: var(--font-normal); color: var(--color-text-muted); font-size: var(--text-xs); }
.req { color: #ef4444; }

.form-input {
  width: 100%; padding: var(--space-3) var(--space-4);
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-family: var(--font-sans);
  color: var(--color-text); background: var(--color-bg);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  box-sizing: border-box;
}
.form-input:focus {
  outline: none; border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(0,75,156,0.12);
}

.form-error {
  color: #ef4444; font-size: var(--text-sm);
  background: rgba(239,68,68,0.08); padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg); border: 1px solid rgba(239,68,68,0.2); margin: 0;
}

.btn-issue {
  display: flex; align-items: center; justify-content: center; gap: var(--space-2);
  width: 100%; padding: var(--space-3) var(--space-6);
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  color: white; border: none; border-radius: var(--radius-lg);
  font-size: var(--text-base); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer; min-height: 48px;
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}
.btn-issue:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.btn-issue:disabled { opacity: 0.6; cursor: not-allowed; }

.page-loading {
  display: flex; align-items: center; justify-content: center; gap: var(--space-3);
  min-height: 300px; color: var(--color-text-muted); font-size: var(--text-sm);
}

.page-error {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-4); min-height: 300px; color: var(--color-text-muted); font-size: var(--text-sm);
}

@keyframes spin { to { transform: rotate(360deg); } }
.loader-spin, .spinner {
  width: 20px; height: 20px; border-radius: 50%;
  border: 2px solid var(--color-border); border-top-color: var(--color-primary);
  animation: spin 0.8s linear infinite;
}
.spinner { border: 2px solid rgba(255,255,255,0.3); border-top-color: white; }
</style>
