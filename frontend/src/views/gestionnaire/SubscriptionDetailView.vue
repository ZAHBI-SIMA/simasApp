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
        <span class="status-badge" :class="statusBadge.cls">
          {{ statusBadge.label }}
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
            <div class="info-row" v-if="sub.client?.email">
              <span class="info-label">Email</span>
              <span class="info-value">{{ sub.client.email }}</span>
            </div>
            <div class="info-row" v-if="sub.wavePhoneNumber">
              <span class="info-label">Téléphone Wave</span>
              <span class="info-value">{{ sub.wavePhoneNumber }}</span>
            </div>
            <div class="info-row" v-if="sub.waveTransactionId">
              <span class="info-label">Réf. Wave</span>
              <span class="info-value info-value--mono">{{ sub.waveTransactionId }}</span>
            </div>
            <div class="info-row" v-if="sub.activityType">
              <span class="info-label">Activité</span>
              <span class="info-value">{{ sub.activityType }}</span>
            </div>
            <div class="info-row" v-if="sub.activityClass">
              <span class="info-label">Classe d'activité</span>
              <span class="info-value">{{ activityClassLabel(sub.activityClass) }}</span>
            </div>
          </div>

          <!-- Options souscrites -->
          <div class="info-card" v-if="sub.selectedOptions?.option1 || sub.selectedOptions?.option2?.selected">
            <h3 class="card-title">Options souscrites</h3>
            <div class="info-row" v-if="sub.selectedOptions?.option1">
              <span class="info-label">Option 1 — Soins dentaires / optiques</span>
              <span class="info-value badge-option">✅ Incluse</span>
            </div>
            <div class="info-row" v-if="sub.selectedOptions?.option2?.selected">
              <span class="info-label">Option 2 — Indemnité journalière</span>
              <span class="info-value badge-option">{{ sub.selectedOptions.option2.dailyAmount?.toLocaleString('fr-FR') }} FCFA/jour</span>
            </div>
          </div>

          <!-- Bilan santé -->
          <div class="info-card" v-if="sub.assessedRiskLevel !== null || sub.declaredPathologies?.length">
            <h3 class="card-title">Bilan santé déclaré</h3>
            <div class="info-row" v-if="sub.assessedRiskLevel !== null">
              <span class="info-label">Niveau de risque</span>
              <span class="info-value" :class="riskLevelClass(sub.assessedRiskLevel)">
                {{ riskLevelLabel(sub.assessedRiskLevel) }}
              </span>
            </div>
            <div v-if="sub.declaredPathologies?.length" class="pathologies-block">
              <span class="info-label">Pathologies déclarées</span>
              <div class="pathology-tags">
                <span v-for="p in sub.declaredPathologies" :key="p" class="pathology-tag">{{ p }}</span>
              </div>
            </div>
            <div v-else class="info-row">
              <span class="info-label">Pathologies déclarées</span>
              <span class="info-value" style="color: #059669">Aucune — RAS</span>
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
              <div class="person-grid">
                <div v-if="person.birthDate" class="person-field">
                  <span class="pf-label">Date de naissance</span>
                  <span class="pf-value">{{ formatDate(person.birthDate) }}</span>
                </div>
                <div v-if="person.gender" class="person-field">
                  <span class="pf-label">Sexe</span>
                  <span class="pf-value">{{ person.gender }}</span>
                </div>
                <div v-if="person.phone" class="person-field">
                  <span class="pf-label">Téléphone</span>
                  <span class="pf-value">{{ person.phone }}</span>
                </div>
                <div v-if="person.profession" class="person-field">
                  <span class="pf-label">Profession</span>
                  <span class="pf-value">{{ person.profession }}</span>
                </div>
                <div v-if="person.cmuNumber" class="person-field">
                  <span class="pf-label">N° CMU</span>
                  <span class="pf-value pf-value--mono">{{ person.cmuNumber }}</span>
                </div>
                <div v-if="person.address" class="person-field person-field--full">
                  <span class="pf-label">Adresse</span>
                  <span class="pf-value">{{ person.address }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Pièces justificatives -->
          <div class="info-card" v-if="hasDocuments">
            <h3 class="card-title">📎 Pièces justificatives</h3>
            <div
              v-for="(person, idx) in sub.healthInsuredPersons"
              :key="idx"
              class="docs-person-block"
            >
              <template v-if="person.documents && (person.documents.cniRecto || person.documents.cniVerso || person.documents.photo || person.documents.birthCert)">
                <div class="docs-person-header">
                  <span class="person-type">{{ personTypeLabel(person.type) }}</span>
                  <span class="person-name">{{ person.name }}</span>
                </div>
                <div class="docs-files-row">
                  <a
                    v-if="person.documents.cniRecto"
                    :href="docUrl(person.documents.cniRecto)"
                    target="_blank"
                    download
                    class="doc-btn"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    CNI recto
                  </a>
                  <a
                    v-if="person.documents.cniVerso"
                    :href="docUrl(person.documents.cniVerso)"
                    target="_blank"
                    download
                    class="doc-btn"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    CNI verso
                  </a>
                  <a
                    v-if="person.documents.photo"
                    :href="docUrl(person.documents.photo)"
                    target="_blank"
                    download
                    class="doc-btn"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Photo d'identité
                  </a>
                  <a
                    v-if="person.documents.birthCert"
                    :href="docUrl(person.documents.birthCert)"
                    target="_blank"
                    download
                    class="doc-btn"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                    Acte de naissance
                  </a>
                </div>
              </template>
            </div>
          </div>

          <!-- Signature du client -->
          <div class="info-card" v-if="sub.signatureData">
            <h3 class="card-title">Signature du souscripteur</h3>
            <div class="signature-wrap">
              <img :src="sub.signatureData" alt="Signature du client" class="signature-img" />
              <p class="signature-note">Signature électronique recueillie lors de la souscription</p>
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

          <!-- Garanties avec sous-numéros de police (contrat émis) -->
          <div class="info-card info-card--guarantees" v-if="sub.contractNumber && sub.formula.guarantees?.length">
            <h3 class="card-title">📋 Garanties — Sous-numéros de police</h3>
            <div class="guarantee-subpolice-list">
              <div
                v-for="(cat, idx) in sub.formula.guarantees"
                :key="cat.code"
                class="gsub-row"
              >
                <div class="gsub-left">
                  <span class="gsub-num">{{ sub.contractNumber }}/{{ String(idx + 1).padStart(2, '0') }}</span>
                  <div class="gsub-info">
                    <span class="gsub-category">{{ cat.category }}</span>
                    <span class="gsub-desc" v-if="cat.description">{{ cat.description }}</span>
                  </div>
                </div>
                <div class="gsub-right">
                  <span class="gsub-rate" v-if="cat.coverageRate">{{ cat.coverageRate }}</span>
                  <div class="gsub-items">
                    <span v-for="item in cat.items" :key="item" class="gsub-item">{{ item }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Statut suspendu -->
          <div class="info-card info-card--warning" v-if="sub.status === 'SUSPENDED'">
            <h3 class="card-title">⏸️ Carte suspendue</h3>
            <div class="info-row">
              <span class="info-label">Motif</span>
              <span class="info-value">{{ sub.suspensionReason || '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Suspendu le</span>
              <span class="info-value">{{ sub.suspendedAt ? formatDate(sub.suspendedAt) : '—' }}</span>
            </div>
            <p class="warning-notice">Le client ne peut plus utiliser sa carte tant qu'elle n'est pas réactivée.</p>
          </div>

          <!-- Statut résilié -->
          <div class="info-card info-card--danger" v-if="sub.status === 'CANCELLED'">
            <h3 class="card-title">❌ Contrat résilié</h3>
            <div class="info-row">
              <span class="info-label">Motif</span>
              <span class="info-value">{{ sub.cancellationReason || '—' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Résilié le</span>
              <span class="info-value">{{ sub.cancelledAt ? formatDate(sub.cancelledAt) : '—' }}</span>
            </div>
          </div>

          <!-- Échéancier (mode échelonné) -->
          <div class="info-card" v-if="sub.paymentMode === 'installment'">
            <h3 class="card-title">📅 Échéancier de paiement</h3>
            <div class="install-summary">
              <div class="install-stat">
                <span class="install-stat-label">Mode</span>
                <span class="install-stat-value">{{ sub.installmentCount }}× mensualités</span>
              </div>
              <div class="install-stat">
                <span class="install-stat-label">Prime totale</span>
                <span class="install-stat-value">{{ formatAmount(sub.effectivePremium) }}</span>
              </div>
              <div class="install-stat">
                <span class="install-stat-label">Versement initial</span>
                <span class="install-stat-value">{{ formatAmount(sub.upfrontAmount) }} ({{ sub.upfrontPercent }}%)</span>
              </div>
              <div class="install-stat">
                <span class="install-stat-label">Mensualité</span>
                <span class="install-stat-value">{{ formatAmount(sub.monthlyInstallment) }}</span>
              </div>
            </div>

            <table class="install-table" v-if="sub.installments?.length">
              <thead>
                <tr><th>Versement</th><th>Échéance</th><th>Montant</th><th>Statut</th></tr>
              </thead>
              <tbody>
                <tr v-for="inst in sub.installments" :key="inst.id" :class="['install-row', `install-row--${inst.status.toLowerCase()}`]">
                  <td>{{ inst.monthNumber === 0 ? 'Versement initial' : `Mensualité ${inst.monthNumber}` }}</td>
                  <td>{{ formatDate(inst.dueDate) }}</td>
                  <td class="install-amount">{{ formatAmount(String(inst.amount)) }}</td>
                  <td>
                    <span :class="['install-badge', `install-badge--${inst.status.toLowerCase()}`]">
                      {{ instStatusLabel(inst.status) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
            <p v-else class="install-empty">Échéancier non encore généré.</p>
          </div>
        </div>

        <!-- Colonne droite : actions selon état -->
        <div class="action-panel">
          <!-- 1) Émission de contrat (souscription pending) -->
          <div class="issue-card" v-if="!sub.contractNumber && sub.status === 'ACTIVE'">
            <h3 class="card-title">Émettre le contrat</h3>
            <p class="issue-desc">
              Vérifiez le dossier puis renseignez les dates et le numéro de police pour
              activer le contrat côté client.
            </p>

            <form @submit.prevent="handleIssue" class="issue-form">
              <div class="form-group">
                <label class="form-label">N° de police <span class="hint">(auto si vide)</span></label>
                <input v-model="form.policeNumber" type="text" class="form-input" placeholder="RELAX-2025-00001" />
              </div>
              <div class="form-group">
                <label class="form-label">Date de début <span class="req">*</span></label>
                <input v-model="form.startDate" type="date" class="form-input" required @change="autoEndDate" />
              </div>
              <div class="form-group">
                <label class="form-label">Date de fin <span class="req">*</span></label>
                <input v-model="form.endDate" type="date" class="form-input" required :min="form.startDate" />
              </div>

              <p v-if="actionError" class="form-error">{{ actionError }}</p>

              <button type="submit" class="btn-issue" :disabled="busy">
                {{ busy ? 'Émission…' : 'Émettre le contrat' }}
              </button>
            </form>
          </div>

          <!-- 2) Actions sur contrat actif (suspend / terminate) -->
          <div class="action-card" v-else-if="sub.status === 'ACTIVE' && sub.contractNumber">
            <h3 class="card-title">Actions sur le contrat</h3>
            <p class="action-desc">Le contrat est actif. Vous pouvez le suspendre temporairement ou le résilier définitivement.</p>

            <button class="btn-action-primary btn-warning" @click="openSuspendModal" :disabled="busy">
              ⏸️ Suspendre la carte
            </button>
            <button class="btn-action-primary btn-danger" @click="openTerminateModal" :disabled="busy">
              ❌ Résilier le contrat
            </button>
          </div>

          <!-- 3) Actions sur contrat suspendu -->
          <div class="action-card" v-else-if="sub.status === 'SUSPENDED'">
            <h3 class="card-title">Carte suspendue</h3>
            <p class="action-desc">Le client ne peut plus utiliser sa carte. Réactivez-la une fois le retard de paiement régularisé.</p>

            <button class="btn-action-primary btn-success" @click="handleReactivate" :disabled="busy">
              ✅ Réactiver la carte
            </button>
            <button class="btn-action-primary btn-danger" @click="openTerminateModal" :disabled="busy">
              ❌ Résilier le contrat
            </button>
          </div>

          <!-- 4) Révision médicale -->
          <div class="action-card" v-else-if="sub.status === 'PENDING_MEDICAL_REVIEW'">
            <h3 class="card-title">🔬 Révision médicale</h3>
            <p class="action-desc">Ce dossier présente un risque élevé. Examinez les antécédents déclarés avant de prendre votre décision.</p>

            <div class="form-group" style="margin-top: var(--space-2)">
              <label class="form-label">Note médicale <span class="hint">(optionnelle)</span></label>
              <textarea v-model="medicalNote" class="form-input modal-textarea" rows="3" placeholder="Observations, conditions d'acceptation…"></textarea>
            </div>

            <p v-if="actionError" class="form-error">{{ actionError }}</p>

            <button class="btn-action-primary btn-success" @click="handleMedicalApprove" :disabled="busy">
              ✅ Approuver le dossier
            </button>
            <button class="btn-action-primary btn-danger" @click="handleMedicalReject" :disabled="busy">
              ❌ Rejeter le dossier
            </button>
          </div>

          <!-- 5) Contrat résilié — pas d'actions -->
          <div class="action-card action-card--readonly" v-else-if="sub.status === 'CANCELLED'">
            <h3 class="card-title">Contrat clôturé</h3>
            <p class="action-desc">Ce contrat est résilié. Aucune action supplémentaire n'est possible.</p>
          </div>
        </div>

        <!-- Modale Suspendre -->
        <div v-if="modal === 'suspend'" class="modal-overlay" @click.self="modal = null">
          <div class="modal-card">
            <h3 class="modal-title">⏸️ Suspendre la carte</h3>
            <p class="modal-desc">Indiquez le motif de la suspension. Le client sera notifié.</p>
            <textarea v-model="reason" class="form-input modal-textarea" rows="3" placeholder="Ex. Retard de paiement de la mensualité 3"></textarea>
            <p v-if="actionError" class="form-error">{{ actionError }}</p>
            <div class="modal-actions">
              <button class="btn-ghost" @click="modal = null">Annuler</button>
              <button class="btn-action-primary btn-warning" @click="handleSuspend" :disabled="busy">
                {{ busy ? 'Suspension…' : 'Confirmer la suspension' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Modale Résilier -->
        <div v-if="modal === 'terminate'" class="modal-overlay" @click.self="modal = null">
          <div class="modal-card">
            <h3 class="modal-title">❌ Résilier le contrat</h3>
            <p class="modal-desc">Cette action est définitive. Le client ne pourra plus utiliser ce contrat.</p>
            <textarea v-model="reason" class="form-input modal-textarea" rows="3" placeholder="Motif de résiliation"></textarea>
            <p v-if="actionError" class="form-error">{{ actionError }}</p>
            <div class="modal-actions">
              <button class="btn-ghost" @click="modal = null">Annuler</button>
              <button class="btn-action-primary btn-danger" @click="handleTerminate" :disabled="busy">
                {{ busy ? 'Résiliation…' : 'Confirmer la résiliation' }}
              </button>
            </div>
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
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { gestionnaireService, type HealthSubscription, type IssueContractPayload } from '@/services/gestionnaire.service';

// ── Helpers documents ─────────────────────────────────────────────────────────
const _backendBase = (() => {
  const apiUrl = (import.meta.env.VITE_API_URL as string) || '';
  return apiUrl.replace(/\/api\/?$/, '');
})();

function docUrl(path: string): string {
  return _backendBase + path;
}

const route = useRoute();

const sub = ref<HealthSubscription | null>(null);
const loading = ref(false);
const busy = ref(false);
const actionError = ref('');

// État UI
const modal = ref<null | 'suspend' | 'terminate'>(null);
const reason = ref('');

const form = ref({
  policeNumber: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: '',
});

// ── Computed : pièces justificatives ─────────────────────────────────────────
const hasDocuments = computed(() =>
  sub.value?.healthInsuredPersons?.some((p) => {
    const d = p.documents;
    return d && (d.cniRecto || d.cniVerso || d.photo || d.birthCert);
  }) ?? false
);

// ── Computed : badge statut visuel ────────────────────────────────────────
const statusBadge = computed(() => {
  if (!sub.value) return { label: '', cls: '' };
  const s = sub.value;
  if (s.status === 'CANCELLED') return { label: '❌ Résilié',          cls: 'status-badge--danger' };
  if (s.status === 'SUSPENDED') return { label: '⏸️ Suspendu',          cls: 'status-badge--warning' };
  if (s.status === 'ACTIVE' && !s.contractNumber) return { label: '⏳ En attente de contrat', cls: 'status-badge--pending' };
  if (s.status === 'ACTIVE' && s.contractNumber)  return { label: '✅ Contrat actif',         cls: 'status-badge--issued' };
  return { label: s.status, cls: 'status-badge--pending' };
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
  const map: Record<string, string> = { individuelle: 'Individuelle', duo: 'Duo', famille: 'Famille', '1': 'Individuelle', '2': 'Duo', '3': 'Famille' };
  return type ? (map[type] ?? type) : '—';
};

const personTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    principal: 'Assuré principal', conjoint: 'Conjoint(e)', enfant: 'Enfant',
    parent: 'Parent', autre: 'Autre',
  };
  // enfant_supp_N → "Enfant supplémentaire"
  if (type?.startsWith('enfant_supp_')) return 'Enfant supplémentaire';
  return map[type] ?? type;
};

const activityClassLabel = (cls: string) => {
  const map: Record<string, string> = {
    CLASS_1: 'Classe 1 — Fonctionnaire / Cadre salarié',
    CLASS_2: 'Classe 2 — Travailleur indépendant',
    CLASS_3: 'Classe 3 — Commerçant / Artisan',
    CLASS_4: 'Classe 4 — Enfant à charge / Inactif',
  };
  return map[cls] ?? cls;
};

const riskLevelLabel = (level: number | null) => {
  if (level === null) return '—';
  if (level === 0) return '✅ Risque faible';
  if (level === 1) return '🟡 Risque modéré';
  if (level === 2) return '🟠 Risque élevé';
  return '🔴 Risque très élevé';
};

const riskLevelClass = (level: number | null) => {
  if (level === 0) return 'risk--low';
  if (level === 1) return 'risk--medium';
  if (level === 2) return 'risk--high';
  return 'risk--critical';
};

const formatAmount = (amount: string | null) =>
  amount ? `${Number(amount).toLocaleString('fr-FR')} FCFA` : '—';

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

const instStatusLabel = (s: string) => ({
  PAID: '✅ Payé', PENDING: '⏳ À venir', OVERDUE: '⚠️ En retard',
}[s] ?? s);

// ── Actions ───────────────────────────────────────────────────────────────
const reload = async () => {
  const res: any = await gestionnaireService.getSubscription(route.params.id as string);
  sub.value = res.data;
};

const handleIssue = async () => {
  actionError.value = '';
  if (!form.value.startDate || !form.value.endDate) {
    actionError.value = 'Les dates de début et de fin sont requises.';
    return;
  }
  busy.value = true;
  try {
    const res: any = await gestionnaireService.issueContract(route.params.id as string, {
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      policeNumber: form.value.policeNumber || undefined,
    });
    sub.value = res.data;
    await reload(); // recharger pour avoir les installments
  } catch (err: any) {
    actionError.value = err?.response?.data?.message ?? err?.message ?? 'Une erreur est survenue.';
  } finally {
    busy.value = false;
  }
};

const medicalNote = ref('');

const handleMedicalApprove = async () => {
  if (!confirm('Approuver ce dossier et activer la souscription ?')) return;
  busy.value = true; actionError.value = '';
  try {
    await gestionnaireService.medicalReview(route.params.id as string, 'approve', medicalNote.value.trim() || undefined);
    await reload();
  } catch (err: any) {
    actionError.value = err?.message ?? 'Erreur';
  } finally {
    busy.value = false;
  }
};

const handleMedicalReject = async () => {
  if (!confirm('Rejeter ce dossier ? Le client sera informé de son inéligibilité.')) return;
  busy.value = true; actionError.value = '';
  try {
    await gestionnaireService.medicalReview(route.params.id as string, 'reject', medicalNote.value.trim() || undefined);
    await reload();
  } catch (err: any) {
    actionError.value = err?.message ?? 'Erreur';
  } finally {
    busy.value = false;
  }
};

const openSuspendModal   = () => { reason.value = ''; actionError.value = ''; modal.value = 'suspend'; };
const openTerminateModal = () => { reason.value = ''; actionError.value = ''; modal.value = 'terminate'; };

const handleSuspend = async () => {
  if (!reason.value.trim()) { actionError.value = 'Le motif est requis.'; return; }
  busy.value = true; actionError.value = '';
  try {
    await gestionnaireService.suspendCard(route.params.id as string, reason.value.trim());
    await reload();
    modal.value = null;
  } catch (err: any) {
    actionError.value = err?.response?.data?.message ?? err?.message ?? 'Erreur';
  } finally {
    busy.value = false;
  }
};

const handleReactivate = async () => {
  if (!confirm('Réactiver la carte de ce client ?')) return;
  busy.value = true; actionError.value = '';
  try {
    await gestionnaireService.reactivateCard(route.params.id as string);
    await reload();
  } catch (err: any) {
    actionError.value = err?.response?.data?.message ?? err?.message ?? 'Erreur';
  } finally {
    busy.value = false;
  }
};

const handleTerminate = async () => {
  if (!reason.value.trim()) { actionError.value = 'Le motif est requis.'; return; }
  busy.value = true; actionError.value = '';
  try {
    await gestionnaireService.terminateContract(route.params.id as string, reason.value.trim());
    await reload();
    modal.value = null;
  } catch (err: any) {
    actionError.value = err?.response?.data?.message ?? err?.message ?? 'Erreur';
  } finally {
    busy.value = false;
  }
};

onMounted(async () => {
  loading.value = true;
  try {
    await reload();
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
.status-badge--issued  { background: rgba(16,185,129,0.1); color: #059669; border: 1px solid rgba(16,185,129,0.3); }
.status-badge--warning { background: rgba(249,115,22,0.1); color: #C2410C; border: 1px solid rgba(249,115,22,0.3); }
.status-badge--danger  { background: rgba(239,68,68,0.1);  color: #B91C1C; border: 1px solid rgba(239,68,68,0.3); }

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
.info-card--warning { border-color: rgba(249,115,22,0.4); background: rgba(249,115,22,0.04); }
.info-card--danger  { border-color: rgba(239,68,68,0.4);  background: rgba(239,68,68,0.04); }

.warning-notice {
  margin: var(--space-4) 0 0 0;
  font-size: var(--text-sm); color: #C2410C;
  background: rgba(249,115,22,0.08);
  padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg);
}

/* Échéancier */
.install-summary {
  display: grid; grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3); margin-bottom: var(--space-4);
}
.install-stat { display: flex; flex-direction: column; gap: 2px; padding: var(--space-2) var(--space-3); background: var(--color-bg); border-radius: var(--radius-lg); }
.install-stat-label { font-size: 11px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .04em; }
.install-stat-value { font-size: var(--text-sm); font-weight: var(--font-bold); color: var(--color-text); }

.install-table { width: 100%; border-collapse: collapse; margin-top: var(--space-3); }
.install-table th { text-align: left; padding: var(--space-2) var(--space-3); font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .05em; border-bottom: 1px solid var(--color-border); }
.install-table td { padding: var(--space-3); font-size: var(--text-sm); border-bottom: 1px solid var(--color-border); }
.install-table tr:last-child td { border-bottom: none; }
.install-amount { font-weight: var(--font-semibold); }
.install-row--paid    { background: rgba(16,185,129,.04); }
.install-row--overdue { background: rgba(239,68,68,.04); }

.install-badge {
  display: inline-block; padding: 2px 10px; border-radius: 999px;
  font-size: 11px; font-weight: var(--font-semibold);
}
.install-badge--paid    { background: rgba(16,185,129,.12); color: #059669; }
.install-badge--pending { background: rgba(99,102,241,.10); color: #4338CA; }
.install-badge--overdue { background: rgba(239,68,68,.12);  color: #B91C1C; }
.install-empty { font-size: var(--text-sm); color: var(--color-text-muted); padding: var(--space-3); text-align: center; }

/* Action panel */
.action-panel { display: flex; flex-direction: column; gap: var(--space-4); }

.action-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-5);
  box-shadow: var(--shadow-sm); position: sticky; top: 90px;
  display: flex; flex-direction: column; gap: var(--space-3);
}
.action-card--readonly { opacity: 0.7; }
.action-desc { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; line-height: 1.5; }

.btn-action-primary {
  display: flex; align-items: center; justify-content: center; gap: var(--space-2);
  width: 100%; padding: var(--space-3) var(--space-4);
  border: none; border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer;
  transition: opacity .2s, transform .2s;
}
.btn-action-primary:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.btn-action-primary:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-warning { background: #F97316; color: white; }
.btn-danger  { background: #DC2626; color: white; }
.btn-success { background: #16A34A; color: white; }

.btn-ghost {
  padding: var(--space-3) var(--space-4); background: transparent;
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  color: var(--color-text); font-size: var(--text-sm); font-weight: var(--font-medium);
  cursor: pointer; font-family: var(--font-sans);
}
.btn-ghost:hover { background: var(--color-bg); }

/* Modale */
.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.5);
  display: flex; align-items: center; justify-content: center;
  padding: var(--space-6); z-index: 100;
}
.modal-card {
  background: var(--color-surface); border-radius: var(--radius-xl);
  padding: var(--space-6); width: 100%; max-width: 480px;
  display: flex; flex-direction: column; gap: var(--space-4);
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}
.modal-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.modal-desc { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; }
.modal-textarea { resize: vertical; min-height: 80px; font-family: var(--font-sans); }
.modal-actions { display: flex; gap: var(--space-3); justify-content: flex-end; margin-top: var(--space-2); }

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
  padding: var(--space-4); margin-bottom: var(--space-3);
  background: var(--color-bg);
}
.person-card:last-child { margin-bottom: 0; }

.person-header {
  display: flex; align-items: center; gap: var(--space-2);
  margin-bottom: var(--space-3); flex-wrap: wrap;
}

.person-type {
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: #004B9C; background: rgba(0,75,156,0.1);
  padding: 2px 10px; border-radius: 999px;
}

.person-name { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); flex: 1; }

.person-subpolice {
  font-size: var(--text-xs); font-weight: var(--font-bold);
  color: #059669; background: rgba(16,185,129,0.1);
  padding: 2px 10px; border-radius: 999px;
  border: 1px solid rgba(16,185,129,0.3); font-family: monospace;
}

.person-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-2);
}

.person-field {
  display: flex; flex-direction: column; gap: 2px;
  padding: var(--space-2) var(--space-3);
  background: var(--color-surface); border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
}

.person-field--full { grid-column: 1 / -1; }

.pf-label { font-size: 10px; text-transform: uppercase; letter-spacing: .04em; color: var(--color-text-muted); font-weight: var(--font-semibold); }
.pf-value { font-size: var(--text-sm); color: var(--color-text); font-weight: var(--font-medium); }
.pf-value--mono { font-family: monospace; color: #059669; }

/* Options souscrites */
.badge-option {
  font-size: var(--text-xs); font-weight: var(--font-semibold);
  color: #059669; background: rgba(16,185,129,0.1);
  padding: 2px 10px; border-radius: 999px;
}

/* Bilan santé */
.pathologies-block {
  padding: var(--space-2) 0; display: flex; flex-direction: column; gap: var(--space-2);
}
.pathology-tags { display: flex; flex-wrap: wrap; gap: var(--space-1); }
.pathology-tag {
  font-size: 11px; font-weight: var(--font-medium);
  padding: 3px 10px; border-radius: 999px;
  background: rgba(239,68,68,0.08); color: #B91C1C;
  border: 1px solid rgba(239,68,68,0.2);
}

.risk--low      { color: #059669; }
.risk--medium   { color: #D97706; }
.risk--high     { color: #EA580C; }
.risk--critical { color: #B91C1C; }

/* Signature */
.signature-wrap {
  display: flex; flex-direction: column; align-items: center; gap: var(--space-3);
  padding: var(--space-4);
  background: #F8FAFC; border-radius: var(--radius-lg);
  border: 1px dashed var(--color-border);
}
.signature-img {
  max-width: 320px; max-height: 120px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: white; padding: var(--space-2);
}
.signature-note { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }

/* Garanties avec sous-numéros de police */
.info-card--guarantees { border-color: rgba(0,75,156,0.25); background: rgba(0,75,156,0.02); }

.guarantee-subpolice-list { display: flex; flex-direction: column; gap: var(--space-2); }

.gsub-row {
  display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-4);
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  transition: background var(--transition-fast);
}
.gsub-row:hover { background: var(--color-bg); }

.gsub-left { display: flex; align-items: flex-start; gap: var(--space-3); min-width: 0; flex: 1; }

.gsub-num {
  font-family: monospace; font-size: var(--text-xs); font-weight: var(--font-bold);
  color: #004B9C; background: rgba(0,75,156,0.1);
  padding: 3px 10px; border-radius: 999px;
  border: 1px solid rgba(0,75,156,0.2); white-space: nowrap; flex-shrink: 0;
}

.gsub-info { display: flex; flex-direction: column; gap: 2px; }
.gsub-category { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.gsub-desc { font-size: var(--text-xs); color: var(--color-text-muted); }

.gsub-right { display: flex; flex-direction: column; align-items: flex-end; gap: var(--space-1); flex-shrink: 0; }

.gsub-rate {
  font-size: var(--text-xs); font-weight: var(--font-bold);
  color: #059669; background: rgba(16,185,129,0.1);
  padding: 2px 8px; border-radius: 999px;
}

.gsub-items { display: flex; flex-wrap: wrap; gap: 4px; justify-content: flex-end; }
.gsub-item {
  font-size: 10px; color: var(--color-text-muted);
  background: var(--color-bg); border: 1px solid var(--color-border);
  padding: 1px 6px; border-radius: 999px;
}

.success-notice {
  margin: var(--space-4) 0 0 0;
  font-size: var(--text-sm); color: #059669;
  background: rgba(16,185,129,0.08);
  padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg);
}

/* Pièces justificatives */
.docs-person-block { margin-bottom: var(--space-4); }
.docs-person-block:last-child { margin-bottom: 0; }

.docs-person-header {
  display: flex; align-items: center; gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.docs-files-row {
  display: flex; flex-wrap: wrap; gap: var(--space-2);
}

.doc-btn {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-bg); border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-primary); text-decoration: none;
  transition: background var(--transition-fast), border-color var(--transition-fast), transform .15s;
  cursor: pointer;
}
.doc-btn:hover {
  background: rgba(0,75,156,0.06);
  border-color: var(--color-primary);
  transform: translateY(-1px);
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
