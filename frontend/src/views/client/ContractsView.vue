<template>
  <div class="page">

    <!-- ── En-tête ──────────────────────────────────────────────────── -->
    <div class="page-header">
      <div>
        <h2 class="page-title">Mes Contrats</h2>
        <p class="page-sub">Retrouvez l'ensemble de vos contrats d'assurance</p>
      </div>
      <RouterLink to="/" class="btn-primary">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Nouveau contrat
      </RouterLink>
    </div>

    <!-- ── Filtres ───────────────────────────────────────────────────── -->
    <div class="filters-bar">
      <div class="filter-tabs">
        <button
          v-for="f in STATUS_FILTERS"
          :key="f.value"
          :class="['filter-tab', { 'filter-tab--active': activeFilter === f.value }]"
          @click="applyFilter(f.value)"
          type="button"
        >
          {{ f.label }}
          <span v-if="f.value === activeFilter && !loading" class="filter-count">{{ total }}</span>
        </button>
      </div>
    </div>

    <!-- ── Skeleton ──────────────────────────────────────────────────── -->
    <div v-if="loading" class="contracts-grid">
      <div v-for="i in 4" :key="i" class="contract-card skeleton-card"></div>
    </div>

    <!-- ── Vide ──────────────────────────────────────────────────────── -->
    <div v-else-if="contracts.length === 0" class="empty-state">
      <div class="empty-icon-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
      </div>
      <p class="empty-title">Aucun contrat trouvé</p>
      <p class="empty-sub">{{ activeFilter ? 'Aucun contrat avec ce statut.' : 'Souscrivez votre premier produit.' }}</p>
      <RouterLink to="/" class="btn-primary">Découvrir nos produits</RouterLink>
    </div>

    <!-- ── Grille de contrats ────────────────────────────────────────── -->
    <div v-else class="contracts-grid">
      <div
        v-for="contract in contracts"
        :key="contract.id"
        class="contract-card"
        @click="openDetail(contract.id)"
      >
        <!-- Bande colorée produit -->
        <div class="card-accent" :style="{ background: contract.product.accentColor }"></div>

        <div class="card-body">
          <!-- Ligne produit + statut -->
          <div class="card-top">
            <div class="card-product">
              <span class="card-product-dot" :style="{ background: contract.product.accentColor }"></span>
              <span class="card-product-name">{{ contract.product.name }}</span>
            </div>
            <span :class="['status-badge', statusClass(contract.status, contract.contractNumber)]">
              {{ statusLabel(contract.status, contract.contractNumber) }}
            </span>
          </div>

          <!-- Formule -->
          <p class="card-formula">{{ contract.formula.name }}</p>

          <!-- Numéro -->
          <p class="card-number">{{ contract.contractNumber || 'En attente d\'attribution' }}</p>

          <div class="card-divider"></div>

          <!-- Dates + prime -->
          <div class="card-footer">
            <div class="card-dates" v-if="contract.startDate">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
              <span>{{ formatDate(contract.startDate) }} → {{ formatDate(contract.endDate) }}</span>
            </div>
            <div class="card-premium" v-if="contract.premiumPaid">
              <span class="premium-amount">{{ formatAmount(Number(contract.premiumPaid)) }}</span>
              <span class="premium-freq">{{ freqLabel(contract.premiumFrequency) }}</span>
            </div>
          </div>
        </div>

        <!-- Flèche détail -->
        <div class="card-arrow">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </div>
      </div>
    </div>

    <!-- ── Pagination ────────────────────────────────────────────────── -->
    <div v-if="totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="page === 1" @click="goToPage(page - 1)" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button
        v-for="p in pageNumbers"
        :key="p"
        :class="['page-btn', { 'page-btn--active': p === page }]"
        @click="goToPage(p)"
        type="button"
      >{{ p }}</button>
      <button class="page-btn" :disabled="page === totalPages" @click="goToPage(page + 1)" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>

    <!-- ── Erreur ──────────────────────────────────────────────────── -->
    <div v-if="error" class="error-banner">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      {{ error }}
    </div>

    <!-- ── Toast paiement confirmé ────────────────────────────────────── -->
    <Transition name="toast">
      <div v-if="paySuccessMsg" class="pay-toast">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18"><polyline points="20 6 9 17 4 12"/></svg>
        {{ paySuccessMsg }}
      </div>
    </Transition>

    <!-- ── Modal détail ───────────────────────────────────────────────── -->
    <Transition name="modal">
      <div v-if="detailOpen" class="modal-overlay" @click.self="detailOpen = false">
        <div class="modal" role="dialog" aria-modal="true">

          <div v-if="detailLoading" class="modal-loading">
            <div class="spinner"></div>
          </div>

          <template v-else-if="detail">
            <!-- Header modal -->
            <div class="modal-header" :style="{ borderTopColor: detail.product.accentColor }">
              <div>
                <h3 class="modal-title">{{ detail.product.name }}</h3>
                <p class="modal-sub">{{ detail.formula.name }}<template v-if="detail.contractNumber"> · {{ detail.contractNumber }}</template></p>
              </div>
              <button class="modal-close" @click="detailOpen = false" type="button" aria-label="Fermer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div class="modal-body">
              <!-- Statut + dates -->
              <div class="detail-row">
                <div class="detail-item">
                  <span class="detail-label">Statut</span>
                  <span :class="['status-badge', statusClass(detail.status, detail.contractNumber)]">{{ statusLabel(detail.status, detail.contractNumber) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Début</span>
                  <span class="detail-value">{{ formatDate(detail.startDate) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Fin</span>
                  <span class="detail-value">{{ formatDate(detail.endDate) }}</span>
                </div>
                <div class="detail-item">
                  <span class="detail-label">Prime</span>
                  <span class="detail-value detail-value--bold">
                    {{ formatAmount(Number(detail.premiumPaid)) }}
                    <span class="detail-freq">{{ freqLabel(detail.premiumFrequency) }}</span>
                  </span>
                </div>
              </div>

              <!-- Assuré -->
              <div class="detail-section">
                <h4 class="detail-section-title">Informations assuré</h4>
                <div class="detail-row">
                  <div class="detail-item">
                    <span class="detail-label">Souscripteur</span>
                    <span class="detail-value">{{ detail.subscriberName }}</span>
                  </div>
                  <div class="detail-item" v-if="detail.insuredName">
                    <span class="detail-label">Assuré</span>
                    <span class="detail-value">{{ detail.insuredName }}</span>
                  </div>
                  <div class="detail-item" v-if="detail.beneficiaryName">
                    <span class="detail-label">Bénéficiaire</span>
                    <span class="detail-value">{{ detail.beneficiaryName }}</span>
                  </div>
                </div>
              </div>

              <!-- Personnes assurées avec sous-numéros de police -->
              <div class="detail-section" v-if="detail.healthInsuredPersons?.length">
                <h4 class="detail-section-title">Personnes assurées</h4>
                <div class="insured-list">
                  <div
                    v-for="(person, idx) in detail.healthInsuredPersons"
                    :key="idx"
                    class="insured-item"
                  >
                    <div class="insured-item-head">
                      <span class="insured-type-badge">{{ personTypeLabel(person.type) }}</span>
                      <span class="insured-name">{{ person.name }}</span>
                      <span v-if="person.subPoliceNumber" class="insured-subpolice">{{ person.subPoliceNumber }}</span>
                    </div>
                    <div class="insured-details">
                      <span v-if="person.birthDate">{{ formatDate(person.birthDate) }}</span>
                      <span v-if="person.gender"> · {{ person.gender }}</span>
                      <span v-if="person.phone"> · {{ person.phone }}</span>
                      <span v-if="person.cmuNumber"> · CMU: {{ person.cmuNumber }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Garanties avec sous-numéros de police (format catégories) -->
              <div class="detail-section" v-if="detail.contractNumber && detail.formula.guarantees?.length && isCategoryFormat(detail.formula.guarantees)">
                <h4 class="detail-section-title">Garanties — Sous-numéros de police</h4>
                <div class="guarantees-cat-list">
                  <div
                    v-for="(cat, idx) in (detail.formula.guarantees as any[])"
                    :key="cat.code ?? idx"
                    class="gcat-row"
                  >
                    <div class="gcat-head">
                      <span class="gcat-subnum">{{ detail.contractNumber }}/{{ String(idx + 1).padStart(2, '0') }}</span>
                      <span class="gcat-name">{{ cat.category }}</span>
                      <span v-if="cat.coverageRate" class="gcat-rate">{{ cat.coverageRate }}</span>
                    </div>
                    <div class="gcat-items">
                      <span v-for="item in cat.items" :key="item" class="gcat-item">{{ item }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Garanties ancien format (included/label) -->
              <div class="detail-section" v-else-if="detail.formula.guarantees?.length">
                <h4 class="detail-section-title">Garanties incluses</h4>
                <div class="guarantees-list">
                  <div
                    v-for="(g, idx) in (detail.formula.guarantees as any[])"
                    :key="g.label ?? idx"
                    :class="['guarantee-item', { 'guarantee-item--excluded': g.included === false }]"
                  >
                    <svg v-if="g.included !== false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14" class="g-icon g-icon--ok">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="14" height="14" class="g-icon g-icon--no">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                    <span class="g-label">{{ g.label }}</span>
                    <span v-if="g.amount" class="g-amount">{{ g.amount }}</span>
                  </div>
                </div>
              </div>

              <!-- Paiement -->
              <div class="detail-section" v-if="detail.paidAt">
                <h4 class="detail-section-title">Paiement</h4>
                <div class="detail-row">
                  <div class="detail-item">
                    <span class="detail-label">Date de paiement</span>
                    <span class="detail-value">{{ formatDate(detail.paidAt) }}</span>
                  </div>
                  <div class="detail-item" v-if="detail.waveTransactionId">
                    <span class="detail-label">Réf. Wave</span>
                    <span class="detail-value detail-value--mono">{{ detail.waveTransactionId }}</span>
                  </div>
                </div>
              </div>

              <!-- ══ ÉCHÉANCIER ══ -->
              <div class="detail-section" v-if="detail.paymentMode === 'installment' && detail.installments?.length">
                <h4 class="detail-section-title sched-title">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/>
                    <line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                  </svg>
                  Échéancier de paiement
                </h4>

                <!-- 4 tuiles résumé -->
                <div class="sched-tiles">
                  <div class="sched-tile">
                    <span class="sched-tile-lbl">MODE</span>
                    <span class="sched-tile-val">{{ detail.installmentCount }}× mensualités</span>
                  </div>
                  <div class="sched-tile">
                    <span class="sched-tile-lbl">PRIME TOTALE</span>
                    <span class="sched-tile-val">{{ fmtCFA(detail.effectivePremium || detail.premiumPaid) }}</span>
                  </div>
                  <div class="sched-tile">
                    <span class="sched-tile-lbl">VERSEMENT INITIAL</span>
                    <span class="sched-tile-val">
                      {{ fmtCFA(detail.upfrontAmount) }}
                      <em v-if="detail.upfrontPercent">({{ detail.upfrontPercent }}%)</em>
                    </span>
                  </div>
                  <div class="sched-tile">
                    <span class="sched-tile-lbl">MENSUALITÉ</span>
                    <span class="sched-tile-val">{{ fmtCFA(detail.monthlyInstallment) }}</span>
                  </div>
                </div>

                <!-- Barre progression -->
                <div class="sched-progress-wrap">
                  <div class="sched-progress-bar">
                    <div class="sched-progress-fill" :style="{ width: schedProgress(detail.installments) + '%' }"/>
                  </div>
                  <span class="sched-progress-lbl">
                    {{ detail.installments.filter(i => i.status === 'PAID').length }}
                    /
                    {{ detail.installments.length }} versements
                  </span>
                </div>

                <!-- Tableau -->
                <div class="sched-table-wrap">
                  <table class="sched-table">
                    <thead>
                      <tr>
                        <th>VERSEMENT</th>
                        <th>ÉCHÉANCE</th>
                        <th class="ta-r">MONTANT</th>
                        <th class="ta-c">STATUT</th>
                        <th class="ta-c">ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="inst in detail.installments" :key="inst.id"
                          :class="{ 'sr--paid': inst.status === 'PAID', 'sr--overdue': inst.status === 'OVERDUE' }">
                        <td class="st-label">{{ inst.monthNumber === 0 ? 'Versement initial' : `Mensualité ${inst.monthNumber}` }}</td>
                        <td class="st-date">{{ formatDate(inst.dueDate) }}</td>
                        <td class="ta-r st-amt">{{ fmtCFA(inst.amount) }}</td>
                        <td class="ta-c">
                          <span class="inst-bdg" :class="`inst-bdg--${inst.status.toLowerCase()}`">
                            <svg v-if="inst.status==='PAID'"    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="10" height="10"><polyline points="20 6 9 17 4 12"/></svg>
                            <svg v-else-if="inst.status==='OVERDUE'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" width="10" height="10"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="10" height="10"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            {{ { PAID:'Payé', PENDING:'À venir', OVERDUE:'En retard' }[inst.status] ?? inst.status }}
                          </span>
                        </td>
                        <td class="ta-c">
                          <button
                            v-if="inst.status !== 'PAID' && isInstDue(inst.dueDate)"
                            class="btn-pay-inst"
                            :disabled="payingInstId === inst.id"
                            @click="payInst(inst.id)"
                            type="button"
                          >
                            <svg v-if="payingInstId !== inst.id" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12">
                              <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                            </svg>
                            <span v-else class="inst-spinner"/>
                            {{ payingInstId === inst.id ? '…' : 'Payer' }}
                          </button>
                          <span v-else-if="inst.status !== 'PAID'" class="inst-future">—</span>
                        </td>
                      </tr>
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colspan="2" class="sf-lbl">Total</td>
                        <td class="ta-r sf-amt">{{ fmtCFA(detail.installments.reduce((s,i)=>s+i.amount,0)) }}</td>
                        <td colspan="2"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>

            <!-- Pied modal -->
            <div class="modal-footer">
              <button class="btn-secondary" @click="detailOpen = false" type="button">Fermer</button>
              <button
                v-if="detail.contractNumber"
                class="btn-primary"
                :disabled="pdfLoading"
                @click="downloadPdf(detail.id)"
                type="button"
              >
                <svg v-if="!pdfLoading" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                </svg>
                <span v-if="pdfLoading" class="pdf-spinner"></span>
                {{ pdfLoading ? 'Génération…' : 'Télécharger le contrat PDF' }}
              </button>
            </div>
          </template>
        </div>
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { clientService, type ClientContract, type ClientContractDetail } from '@/services/client.service';
import api from '@/services/api';

const route  = useRoute();
const router = useRouter();

// ── État ─────────────────────────────────────────────────────────────────────
const contracts   = ref<ClientContract[]>([]);
const loading     = ref(true);
const error       = ref('');
const activeFilter = ref('');
const page        = ref(1);
const total       = ref(0);
const totalPages  = ref(1);

const detailOpen    = ref(false);
const detailLoading = ref(false);
const detail        = ref<ClientContractDetail | null>(null);
const pdfLoading    = ref(false);

// ── Paiement mensualité ───────────────────────────────────────────────────────
const payingInstId  = ref<string | null>(null);
const paySuccessMsg = ref('');

const LIMIT = 9;

const STATUS_FILTERS = [
  { label: 'Tous',       value: '' },
  { label: 'Actifs',     value: 'ACTIVE' },
  { label: 'En attente', value: 'PENDING' },
  { label: 'Expirés',    value: 'EXPIRED' },
  { label: 'Annulés',    value: 'CANCELLED' },
];

const pageNumbers = computed(() => {
  const pages: number[] = [];
  const start = Math.max(1, page.value - 2);
  const end   = Math.min(totalPages.value, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

// ── Chargement ───────────────────────────────────────────────────────────────
const load = async () => {
  loading.value = true;
  error.value   = '';
  try {
    const res = await clientService.getContracts({
      page: page.value,
      limit: LIMIT,
      status: activeFilter.value || undefined,
    });
    contracts.value  = res.data;
    total.value      = res.meta.total;
    totalPages.value = res.meta.totalPages;
  } catch (e: unknown) {
    error.value = e instanceof Error ? e.message : 'Erreur de chargement.';
  } finally {
    loading.value = false;
  }
};

const applyFilter = (val: string) => {
  activeFilter.value = val;
  page.value = 1;
  load();
};

const goToPage = (p: number) => {
  page.value = p;
  load();
};

const openDetail = async (id: string) => {
  detailOpen.value    = true;
  detailLoading.value = true;
  detail.value        = null;
  try {
    const res    = await clientService.getContractDetail(id);
    detail.value = res.data;
  } catch {
    detailOpen.value = false;
  } finally {
    detailLoading.value = false;
  }
};

onMounted(() => {
  load();
  // Retour Wave après paiement d'une mensualité (mode production uniquement)
  const instPaye = route.query.inst_paye as string | undefined;
  if (instPaye) {
    paySuccessMsg.value = '✅ Paiement confirmé ! Votre mensualité a été enregistrée.';
    setTimeout(() => { paySuccessMsg.value = ''; }, 6000);
    router.replace({ query: {} });
  }
  const instErreur = route.query.inst_erreur as string | undefined;
  if (instErreur) {
    error.value = 'Le paiement a échoué ou a été annulé. Veuillez réessayer.';
    router.replace({ query: {} });
  }
});

// ── Téléchargement PDF ───────────────────────────────────────────────────────
const downloadPdf = async (id: string) => {
  pdfLoading.value = true;
  try {
    const blob = await api.get(`/subscriptions/${id}/contract-pdf`, { responseType: 'blob' }) as unknown as Blob;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contrat-${detail.value?.contractNumber ?? id}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    alert('Impossible de générer le contrat PDF. Veuillez réessayer.');
  } finally {
    pdfLoading.value = false;
  }
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const fmtCFA = (n: number | null | undefined) =>
  n ? new Intl.NumberFormat('fr-FR').format(n) + ' FCFA' : '—';

// Bouton Payer visible si l'échéance est dans <= 3 jours ou dépassée
const isInstDue = (dueDate: string): boolean => {
  const due  = new Date(dueDate).getTime();
  const now  = Date.now();
  const diff = due - now;
  return diff <= 3 * 24 * 60 * 60 * 1000; // due dans <= 3 jours ou déjà passée
};

const payInst = async (instId: string) => {
  payingInstId.value = instId;
  try {
    const res = await clientService.testConfirmInstallment(instId);
    paySuccessMsg.value = `✅ ${res.data.label} (contrat ${res.data.contractNumber}) payé avec succès !`;
    setTimeout(() => { paySuccessMsg.value = ''; }, 6000);
    // Recharger le détail pour mettre à jour le statut dans le tableau
    if (detail.value) {
      const refreshed = await clientService.getContractDetail(detail.value.id);
      detail.value = refreshed.data;
    }
  } catch (e: any) {
    alert(e?.response?.data?.message ?? e?.message ?? 'Impossible de confirmer le paiement. Réessayez.');
  } finally {
    payingInstId.value = null;
  }
};

const schedProgress = (installments: any[]) => {
  if (!installments?.length) return 0;
  return Math.round((installments.filter(i => i.status === 'PAID').length / installments.length) * 100);
};

const formatDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const formatAmount = (n: number) =>
  n ? new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n) + ' FCFA' : '—';

const freqLabel = (f: string | null) =>
  f === 'monthly' ? '/ mois' : f === 'annual' ? '/ an' : '';

const CONTRACT_STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVE:                 { label: 'Actif',        cls: 'status--active'  },
  PENDING_PAYMENT:        { label: 'En attente',   cls: 'status--pending' },
  PENDING_MEDICAL_REVIEW: { label: 'En révision',  cls: 'status--pending' },
  SUSPENDED:              { label: 'Suspendu',     cls: 'status--warning' },
  EXPIRED:                { label: 'Expiré',       cls: 'status--error'   },
  CANCELLED:              { label: 'Annulé',       cls: 'status--error'   },
  NOT_ELIGIBLE:           { label: 'Non éligible', cls: 'status--error'   },
  DRAFT:                  { label: 'Brouillon',    cls: 'status--neutral' },
};

// Vérifie si les garanties sont au format catégories (avec code/items) ou ancien format (label/included)
const isCategoryFormat = (guarantees: any[]): boolean =>
  Array.isArray(guarantees) && guarantees.length > 0 && 'items' in (guarantees[0] ?? {});

const personTypeLabel = (type: string) => {
  if (type?.startsWith('enfant_supp_')) return 'Enfant supplémentaire';
  const map: Record<string, string> = {
    principal: 'Assuré principal', conjoint: 'Conjoint(e)',
    enfant: 'Enfant', parent: 'Parent', autre: 'Autre',
  };
  return map[type] ?? type;
};

const statusLabel = (s: string, contractNumber?: string | null) => {
  if (s === 'ACTIVE' && !contractNumber) return 'En attente de validation';
  return CONTRACT_STATUS[s]?.label ?? s;
};
const statusClass = (s: string, contractNumber?: string | null) => {
  if (s === 'ACTIVE' && !contractNumber) return 'status--pending';
  return CONTRACT_STATUS[s]?.cls ?? 'status--neutral';
};
</script>

<style scoped>
.page { display: flex; flex-direction: column; gap: var(--space-6); }

/* ── En-tête ──────────────────────────────────────────────────────── */
.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}

.page-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0 0 4px 0;
}

.page-sub { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; }

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-primary);
  color: white;
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: opacity var(--transition-fast);
}

.btn-primary:hover { opacity: 0.85; }

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-bg);
  color: var(--color-text);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.btn-secondary:hover { background: var(--color-border); }

/* ── Filtres ───────────────────────────────────────────────────────── */
.filters-bar {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  padding: var(--space-2);
  display: inline-flex;
}

.filter-tabs { display: flex; gap: var(--space-1); }

.filter-tab {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border: none;
  border-radius: var(--radius-xl);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  background: transparent;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.filter-tab:hover { background: var(--color-bg); color: var(--color-text); }

.filter-tab--active {
  background: var(--color-primary);
  color: white;
  font-weight: var(--font-semibold);
}

.filter-count {
  background: rgba(255,255,255,0.25);
  font-size: 11px;
  font-weight: var(--font-bold);
  padding: 1px 6px;
  border-radius: var(--radius-full);
}

.filter-tab:not(.filter-tab--active) .filter-count {
  background: var(--color-primary-light);
  color: var(--color-primary);
}

/* ── Grille contrats ──────────────────────────────────────────────── */
.contracts-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

.contract-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  display: flex;
  align-items: stretch;
  cursor: pointer;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
  position: relative;
}

.contract-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.card-accent {
  width: 5px;
  flex-shrink: 0;
}

.card-body {
  flex: 1;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.card-product {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
}

.card-product-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.card-product-name {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-formula {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin: 0;
}

.card-number {
  font-size: var(--text-xs);
  font-family: ui-monospace, monospace;
  color: var(--color-text-secondary);
  margin: 0;
}

.card-divider {
  height: 1px;
  background: var(--color-border);
  margin: var(--space-1) 0;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.card-dates {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.card-premium {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.premium-amount {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text);
}

.premium-freq {
  font-size: 10px;
  color: var(--color-text-secondary);
}

.card-arrow {
  display: flex;
  align-items: center;
  padding: var(--space-2);
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

/* ── Skeleton ──────────────────────────────────────────────────────── */
.skeleton-card {
  min-height: 160px;
  background: linear-gradient(90deg, var(--color-bg) 25%, var(--color-border) 50%, var(--color-bg) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  cursor: default;
  border: none;
}

/* ── Status badges ─────────────────────────────────────────────────── */
.status-badge {
  font-size: 11px;
  font-weight: var(--font-semibold);
  padding: 2px 10px;
  border-radius: var(--radius-full);
  white-space: nowrap;
  flex-shrink: 0;
}

.status--active  { background: rgba(16,185,129,0.12); color: #059669; }
.status--pending { background: rgba(245,158,11,0.12);  color: #D97706; }
.status--warning { background: rgba(249,115,22,0.12);  color: #EA580C; }
.status--error   { background: rgba(239,68,68,0.12);   color: #DC2626; }
.status--neutral { background: var(--color-bg); color: var(--color-text-secondary); border: 1px solid var(--color-border); }

/* ── Vide ──────────────────────────────────────────────────────────── */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-16) var(--space-4);
}

.empty-icon-wrap {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--color-primary-light);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-title { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0; }
.empty-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; }

/* ── Pagination ────────────────────────────────────────────────────── */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
}

.page-btn {
  min-width: 36px;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.page-btn:hover:not(:disabled) { background: var(--color-bg); border-color: var(--color-primary); color: var(--color-primary); }
.page-btn--active { background: var(--color-primary); border-color: var(--color-primary); color: white; }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }

/* ── Erreur ────────────────────────────────────────────────────────── */
.error-banner {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-4);
  background: rgba(239,68,68,0.08);
  border: 1px solid rgba(239,68,68,0.25);
  border-radius: var(--radius-xl);
  color: #DC2626;
  font-size: var(--text-sm);
}

/* ── Modal ─────────────────────────────────────────────────────────── */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  z-index: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.modal {
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 24px 64px rgba(0,0,0,0.2);
  display: flex;
  flex-direction: column;
}

.modal-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-16);
}

.spinner {
  width: 36px;
  height: 36px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

.modal-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-6) var(--space-4);
  border-top: 4px solid var(--color-primary);
  border-bottom: 1px solid var(--color-border);
}

.modal-title { font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 4px 0; }
.modal-sub   { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; font-family: ui-monospace, monospace; }

.modal-close {
  width: 32px;
  height: 32px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
  color: var(--color-text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.modal-close:hover { background: var(--color-border); color: var(--color-text); }

.modal-body {
  flex: 1;
  padding: var(--space-5) var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.detail-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-4);
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-label {
  font-size: var(--text-xs);
  font-weight: var(--font-bold);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.detail-value {
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
  color: var(--color-text);
}

.detail-value--bold { font-weight: var(--font-bold); }
.detail-value--mono { font-family: ui-monospace, monospace; font-size: var(--text-xs); }
.detail-freq { font-size: var(--text-xs); color: var(--color-text-secondary); margin-left: 4px; }

.detail-section { display: flex; flex-direction: column; gap: var(--space-3); }
.detail-section-title {
  font-size: var(--text-sm);
  font-weight: var(--font-bold);
  color: var(--color-text);
  margin: 0;
  padding-bottom: var(--space-2);
  border-bottom: 1px solid var(--color-border);
}

/* Garanties format catégories avec sous-numéros */
.guarantees-cat-list { display: flex; flex-direction: column; gap: var(--space-2); }

.gcat-row {
  border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4); background: var(--color-bg);
}

.gcat-head {
  display: flex; align-items: center; gap: var(--space-2);
  flex-wrap: wrap; margin-bottom: var(--space-2);
}

.gcat-subnum {
  font-family: monospace; font-size: 10px; font-weight: var(--font-bold);
  color: #004B9C; background: rgba(0,75,156,0.1);
  padding: 2px 8px; border-radius: 999px;
  border: 1px solid rgba(0,75,156,0.2); white-space: nowrap;
}

.gcat-name {
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text); flex: 1;
}

.gcat-rate {
  font-size: 10px; font-weight: var(--font-bold);
  color: #059669; background: rgba(16,185,129,0.1);
  padding: 2px 8px; border-radius: 999px;
}

.gcat-items { display: flex; flex-wrap: wrap; gap: 4px; }
.gcat-item {
  font-size: 10px; color: var(--color-text-secondary);
  background: var(--color-surface); border: 1px solid var(--color-border);
  padding: 1px 8px; border-radius: 999px;
}

/* Personnes assurées */
.insured-list { display: flex; flex-direction: column; gap: var(--space-2); }

.insured-item {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-3) var(--space-4);
  background: var(--color-bg);
}

.insured-item-head {
  display: flex; align-items: center; gap: var(--space-2);
  flex-wrap: wrap; margin-bottom: 4px;
}

.insured-type-badge {
  font-size: 10px; font-weight: var(--font-semibold);
  padding: 2px 8px; border-radius: 999px;
  background: rgba(0,75,156,0.1); color: #004B9C;
}

.insured-name {
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text); flex: 1;
}

.insured-subpolice {
  font-size: 10px; font-weight: var(--font-bold);
  padding: 2px 8px; border-radius: 999px;
  background: rgba(16,185,129,0.1); color: #059669;
  border: 1px solid rgba(16,185,129,0.3); font-family: monospace;
}

.insured-details {
  font-size: var(--text-xs); color: var(--color-text-secondary);
}

.guarantees-list { display: flex; flex-direction: column; gap: var(--space-2); }

.guarantee-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-lg);
  background: rgba(16,185,129,0.05);
}

.guarantee-item--excluded { background: rgba(239,68,68,0.05); }

.g-icon--ok  { color: #059669; flex-shrink: 0; }
.g-icon--no  { color: #DC2626; flex-shrink: 0; }
.g-label     { flex: 1; font-size: var(--text-sm); color: var(--color-text); }
.g-amount    { font-size: var(--text-xs); font-weight: var(--font-semibold); color: var(--color-text-secondary); white-space: nowrap; }

.guarantee-item--excluded .g-label { color: var(--color-text-secondary); }

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-6);
  border-top: 1px solid var(--color-border);
}

/* ══ ÉCHÉANCIER dans la modale ════════════════════════════════════════════ */
.sched-title { display: flex; align-items: center; gap: 6px; }

.sched-tiles {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 14px;
}
.sched-tile {
  background: var(--color-bg, #f9fafb);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 10px 14px;
  display: flex; flex-direction: column; gap: 4px;
}
.sched-tile-lbl {
  font-size: 10px; font-weight: 700;
  text-transform: uppercase; letter-spacing: .07em;
  color: var(--color-text-secondary);
}
.sched-tile-val {
  font-size: 14px; font-weight: 700;
  color: var(--color-text);
}
.sched-tile-val em {
  font-style: normal; font-size: 11px; font-weight: 500;
  color: var(--color-text-secondary); margin-left: 3px;
}

.sched-progress-wrap {
  display: flex; align-items: center;
  gap: 10px; margin-bottom: 12px;
}
.sched-progress-bar {
  flex: 1; height: 7px;
  background: var(--color-border); border-radius: 4px; overflow: hidden;
}
.sched-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #004B9C, #51AEE2);
  border-radius: 4px; transition: width .4s ease;
}
.sched-progress-lbl {
  font-size: 11px; color: var(--color-text-secondary);
  white-space: nowrap; flex-shrink: 0;
}

.sched-table-wrap {
  overflow-x: auto;
  border-radius: 10px;
  border: 1px solid var(--color-border);
}
.sched-table {
  width: 100%; border-collapse: collapse; font-size: 13px;
}
.sched-table thead th {
  background: #f8fafc;
  color: var(--color-text-secondary);
  font-size: 10px; font-weight: 700;
  text-transform: uppercase; letter-spacing: .06em;
  padding: 10px 12px; text-align: left;
  border-bottom: 1px solid var(--color-border);
}
.sched-table tbody tr {
  border-bottom: 1px solid #f3f4f6;
  transition: background .12s;
}
.sched-table tbody tr:last-child { border-bottom: none; }
.sched-table tbody tr:hover { background: #f8fafc; }
.sched-table td { padding: 11px 12px; vertical-align: middle; }

.st-label { font-weight: 600; color: var(--color-primary, #004B9C); }
.st-date  { color: var(--color-text-secondary); font-size: 12px; }
.st-amt   { font-weight: 700; color: var(--color-text); }
.ta-r { text-align: right; }
.ta-c { text-align: center; }

.sr--paid    { background: #f0fdf4; }
.sr--paid:hover { background: #dcfce7 !important; }
.sr--overdue { background: #fff7ed; }

.inst-bdg {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 3px 9px; border-radius: 20px;
  font-size: 11px; font-weight: 600; white-space: nowrap;
}
.inst-bdg--paid    { background: #d1fae5; color: #065f46; }
.inst-bdg--pending { background: #fef3c7; color: #92400e; }
.inst-bdg--overdue { background: #fee2e2; color: #991b1b; }

.sched-table tfoot td {
  padding: 10px 12px;
  border-top: 2px solid var(--color-border);
  background: #f8fafc;
}
.sf-lbl { font-weight: 700; color: var(--color-text); }
.sf-amt { font-weight: 700; font-size: 14px; color: var(--color-primary, #004B9C); }

/* ── Modal transition ─────────────────────────────────────────────── */
.modal-enter-active, .modal-leave-active { transition: opacity 200ms ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; }
.modal-enter-active .modal, .modal-leave-active .modal { transition: transform 200ms ease; }
.modal-enter-from .modal, .modal-leave-to .modal { transform: translateY(16px) scale(0.97); }

@keyframes shimmer {
  0%   { background-position:  200% 0; }
  100% { background-position: -200% 0; }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* PDF spinner inline */
.pdf-spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255,255,255,0.4);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* ── Bouton paiement mensualité ───────────────────────────────────── */
.btn-pay-inst {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  background: #004B9C;
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: opacity 0.15s, transform 0.1s;
}
.btn-pay-inst:hover:not(:disabled) {
  opacity: 0.85;
  transform: translateY(-1px);
}
.btn-pay-inst:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* Spinner inline pour le bouton paiement */
.inst-spinner {
  display: inline-block;
  width: 10px;
  height: 10px;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

/* Tiret pour les mensualités futures (pas encore dues) */
.inst-future {
  color: var(--color-text-secondary);
  font-size: 13px;
}

/* ── Toast paiement ────────────────────────────────────────────────── */
.pay-toast {
  position: fixed;
  bottom: 28px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 9000;
  display: flex;
  align-items: center;
  gap: 10px;
  background: #065f46;
  color: white;
  padding: 13px 22px;
  border-radius: 50px;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 8px 24px rgba(0,0,0,0.18);
  white-space: nowrap;
}

.toast-enter-active, .toast-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.toast-enter-from, .toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(16px) scale(0.92);
}

@media (max-width: 900px) {
  .contracts-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 600px) {
  .contracts-grid { grid-template-columns: 1fr; }
  .detail-row     { grid-template-columns: 1fr; }
  .filter-tabs    { flex-wrap: wrap; }
  .pay-toast      { font-size: 12px; padding: 11px 16px; }
}
</style>
