<template>
  <div class="cv">

    <!-- ── En-tête ──────────────────────────────────────────────────────────── -->
    <div class="cv-header">
      <div>
        <h1 class="cv-title">Contrats</h1>
        <p class="cv-sub">Gestion des contrats émis et des dossiers en attente de validation</p>
      </div>
      <button class="btn-export" :disabled="contracts.length === 0" @click="exportExcel">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/>
        </svg>
        Exporter Excel
      </button>
    </div>

    <!-- ── Onglets ──────────────────────────────────────────────────────────── -->
    <div class="tabs-bar">
      <button
        v-for="t in TABS" :key="t.value"
        :class="['tab-btn', { 'tab-btn--active': currentTab === t.value }]"
        @click="switchTab(t.value)"
        type="button"
      >
        <span class="tab-icon">{{ t.icon }}</span>
        {{ t.label }}
        <span
          v-if="t.count !== undefined"
          :class="['tab-count', t.value === 'pending' && t.count > 0 ? 'tab-count--warn' : '']"
        >{{ t.count }}</span>
      </button>
    </div>

    <!-- ── Filtres ──────────────────────────────────────────────────────────── -->
    <div class="filters-bar">
      <div class="search-wrap">
        <svg class="si" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input v-model="filters.search" type="search"
          :placeholder="currentTab === 'pending' ? 'Nom, téléphone…' : 'N° contrat, nom, téléphone…'"
          class="search-input" @input="onSearchInput"/>
      </div>

      <select v-model="filters.productId" class="flt-sel" @change="load(1)">
        <option value="">Tous les produits</option>
        <option v-for="p in products" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>

      <select v-if="currentTab === 'active'" v-model="filters.status" class="flt-sel" @change="load(1)">
        <option value="">Tous les statuts</option>
        <option v-for="s in ACTIVE_STATUSES" :key="s.value" :value="s.value">{{ s.label }}</option>
      </select>

      <div class="date-range">
        <input v-model="filters.dateFrom" type="date" class="flt-sel" title="Depuis" @change="load(1)"/>
        <span class="date-sep">→</span>
        <input v-model="filters.dateTo" type="date" class="flt-sel" title="Jusqu'au" @change="load(1)"/>
      </div>

      <button v-if="hasFilters" class="btn-reset" @click="resetFilters">✕ Réinitialiser</button>
    </div>

    <!-- ── Compteur ─────────────────────────────────────────────────────────── -->
    <div v-if="meta && !loading" class="results-count">
      {{ meta.total }} {{ currentTab === 'pending' ? 'dossier' : 'contrat' }}{{ meta.total > 1 ? 's' : '' }} trouvé{{ meta.total > 1 ? 's' : '' }}
      <span v-if="currentTab === 'pending' && meta.total > 0" class="pending-hint">
        ⚠️ En attente de validation par le gestionnaire
      </span>
    </div>

    <!-- ── Table ─────────────────────────────────────────────────────────────── -->
    <div class="table-card">
      <div v-if="loading" class="table-loading">
        <div class="loader"/><span>Chargement…</span>
      </div>

      <!-- ── Table : Contrats actifs ───────────────────────────────────────── -->
      <table v-else-if="contracts.length > 0 && currentTab === 'active'" class="data-table">
        <thead>
          <tr>
            <th>N° Contrat</th>
            <th>Souscripteur</th>
            <th>Assuré</th>
            <th>Produit / Formule</th>
            <th>Prime</th>
            <th>Mode</th>
            <th>Statut</th>
            <th>Début</th>
            <th>Fin</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="c in contracts" :key="c.id"
            class="tr-clickable"
            @click="openPanel(c)"
          >
            <td>
              <span class="contract-num">{{ c.contractNumber }}</span>
            </td>
            <td>
              <p class="cell-name">{{ c.subscriberName }}</p>
              <p class="cell-sub">{{ c.subscriberPhone }}</p>
            </td>
            <td>
              <p class="cell-name">{{ c.insuredName || '—' }}</p>
              <p class="cell-sub">{{ c.insuredPhone }}</p>
            </td>
            <td>
              <span class="product-badge"
                :style="{ background: c.product.accentColor + '22', color: c.product.accentColor }">
                {{ c.product.name }}
              </span>
              <p class="cell-sub">{{ c.formula.name }}</p>
            </td>
            <td>
              <span v-if="c.premiumPaid" class="premium">{{ fmtCurrency(c.premiumPaid) }}</span>
              <span v-else class="cell-empty">—</span>
              <p v-if="c.premiumFrequency" class="cell-sub">{{ fmtFreq(c.premiumFrequency) }}</p>
            </td>
            <td>
              <span :class="['mode-badge', c.paymentMode === 'installment' ? 'mode-badge--inst' : 'mode-badge--once']">
                {{ c.paymentMode === 'installment' ? 'Échelonné' : 'Unique' }}
              </span>
            </td>
            <td>
              <span class="status-badge" :class="`st--${c.status.toLowerCase()}`">
                {{ statusLabel(c.status) }}
              </span>
            </td>
            <td class="cell-date">{{ c.startDate ? fmtDate(c.startDate) : '—' }}</td>
            <td class="cell-date">{{ c.endDate ? fmtDate(c.endDate) : '—' }}</td>
            <td>
              <button class="btn-detail" @click.stop="openPanel(c)" title="Voir le détail">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <!-- ── Table : En attente de validation ─────────────────────────────── -->
      <table v-else-if="contracts.length > 0 && currentTab === 'pending'" class="data-table">
        <thead>
          <tr>
            <th>Souscripteur</th>
            <th>Produit / Formule</th>
            <th>Prime</th>
            <th>Mode paiement</th>
            <th>Statut</th>
            <th>Date paiement</th>
            <th>Créé le</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="c in contracts" :key="c.id"
            class="tr-clickable tr-pending"
            @click="openPanel(c)"
          >
            <td>
              <p class="cell-name">{{ c.subscriberName }}</p>
              <p class="cell-sub">{{ c.subscriberPhone }}</p>
              <p class="cell-sub" v-if="c.client">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="10" height="10" style="display:inline">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                </svg>
                {{ c.client.fullName }}
              </p>
            </td>
            <td>
              <span class="product-badge"
                :style="{ background: c.product.accentColor + '22', color: c.product.accentColor }">
                {{ c.product.name }}
              </span>
              <p class="cell-sub">{{ c.formula.name }}</p>
            </td>
            <td>
              <span v-if="c.premiumPaid" class="premium">{{ fmtCurrency(c.premiumPaid) }}</span>
              <span v-else class="cell-empty">—</span>
            </td>
            <td>
              <span :class="['mode-badge', c.paymentMode === 'installment' ? 'mode-badge--inst' : 'mode-badge--once']">
                {{ c.paymentMode === 'installment' ? 'Échelonné' : 'Unique' }}
              </span>
            </td>
            <td>
              <span class="status-badge" :class="`st--${c.status.toLowerCase()}`">
                {{ statusLabel(c.status) }}
              </span>
            </td>
            <td class="cell-date">{{ c.paidAt ? fmtDate(c.paidAt) : '—' }}</td>
            <td class="cell-date">{{ fmtDate(c.createdAt) }}</td>
            <td>
              <button class="btn-detail" @click.stop="openPanel(c)" title="Voir le dossier">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-else class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <p>{{ currentTab === 'pending' ? 'Aucun dossier en attente.' : 'Aucun contrat trouvé.' }}</p>
      </div>
    </div>

    <!-- ── Pagination ─────────────────────────────────────────────────────────── -->
    <div v-if="meta && meta.totalPages > 1" class="pagination">
      <button class="page-btn" :disabled="meta.page <= 1" @click="load(meta.page - 1)">‹ Précédent</button>
      <span class="page-info">Page {{ meta.page }} / {{ meta.totalPages }}</span>
      <button class="page-btn" :disabled="meta.page >= meta.totalPages" @click="load(meta.page + 1)">Suivant ›</button>
    </div>

    <!-- ── Panneau détail (slide-over) ───────────────────────────────────────── -->
    <Teleport to="body">
      <Transition name="panel-slide">
        <div v-if="panelOpen" class="panel-overlay" @click.self="closePanel">
          <div class="panel-drawer" role="dialog" aria-modal="true">

            <!-- En-tête panneau -->
            <div class="panel-head">
              <div class="panel-head-info">
                <span
                  v-if="selectedContract"
                  class="panel-product-chip"
                  :style="{ background: selectedContract.product.accentColor + '20', color: selectedContract.product.accentColor }"
                >{{ selectedContract.product.name }}</span>
                <h2 class="panel-title">
                  {{ selectedContract?.contractNumber ?? 'Dossier en cours' }}
                </h2>
                <span
                  v-if="selectedContract"
                  class="status-badge"
                  :class="`st--${selectedContract.status.toLowerCase()}`"
                >{{ statusLabel(selectedContract.status) }}</span>
              </div>
              <button class="panel-close" @click="closePanel" aria-label="Fermer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <!-- Corps panneau -->
            <div class="panel-body">

              <!-- Loader détail -->
              <div v-if="detailLoading" class="detail-loading">
                <div class="loader"/><span>Chargement du dossier…</span>
              </div>

              <template v-else-if="detail">

                <!-- ── 1. Infos contrat ─────────────────────────────────── -->
                <section class="ps">
                  <h3 class="ps-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                    </svg>
                    Informations contrat
                  </h3>
                  <div class="ps-grid">
                    <div class="ps-field"><span class="pf-lbl">Formule</span><b class="pf-val">{{ detail.formula.name }}</b></div>
                    <div class="ps-field" v-if="detail.coverageType">
                      <span class="pf-lbl">Couverture</span><b class="pf-val">{{ detail.coverageType }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.startDate">
                      <span class="pf-lbl">Début</span><b class="pf-val">{{ fmtDate(detail.startDate) }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.endDate">
                      <span class="pf-lbl">Fin</span><b class="pf-val">{{ fmtDate(detail.endDate) }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.paidAt">
                      <span class="pf-lbl">Payé le</span><b class="pf-val">{{ fmtDate(detail.paidAt) }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.waveTransactionId">
                      <span class="pf-lbl">Réf. Wave</span>
                      <b class="pf-val mono">{{ detail.waveTransactionId }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.activityType">
                      <span class="pf-lbl">Activité</span><b class="pf-val">{{ detail.activityType }}</b>
                    </div>
                  </div>
                  <!-- Note révision médicale (si applicable) -->
                  <div v-if="detail.medicalReviewNote" class="review-note">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
                      <line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                    <span>{{ detail.medicalReviewNote }}</span>
                  </div>
                </section>

                <!-- ── 2. Souscripteur & assuré ────────────────────────── -->
                <section class="ps">
                  <h3 class="ps-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    Souscripteur &amp; Assuré
                  </h3>
                  <div class="ps-grid">
                    <div class="ps-field"><span class="pf-lbl">Souscripteur</span><b class="pf-val">{{ detail.subscriberName }}</b></div>
                    <div class="ps-field"><span class="pf-lbl">Tél. souscripteur</span><b class="pf-val">{{ detail.subscriberPhone }}</b></div>
                    <div class="ps-field" v-if="detail.insuredName">
                      <span class="pf-lbl">Assuré principal</span><b class="pf-val">{{ detail.insuredName }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.insuredPhone">
                      <span class="pf-lbl">Tél. assuré</span><b class="pf-val">{{ detail.insuredPhone }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.beneficiaryName">
                      <span class="pf-lbl">Bénéficiaire</span><b class="pf-val">{{ detail.beneficiaryName }}</b>
                    </div>
                    <div class="ps-field" v-if="detail.beneficiaryPhone">
                      <span class="pf-lbl">Tél. bénéficiaire</span><b class="pf-val">{{ detail.beneficiaryPhone }}</b>
                    </div>
                  </div>
                  <!-- Compte client lié -->
                  <div v-if="detail.client" class="client-chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                    <span>Compte client : <b>{{ detail.client.fullName }}</b> · {{ detail.client.phone }}</span>
                    <span v-if="detail.client.email" class="client-email">{{ detail.client.email }}</span>
                  </div>
                  <div v-else class="client-chip client-chip--none">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/>
                      <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    Aucun compte client lié
                  </div>
                </section>

                <!-- ── 3. Personnes assurées (santé) ───────────────────── -->
                <section class="ps" v-if="detail.healthInsuredPersons?.length">
                  <h3 class="ps-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                    </svg>
                    Personnes assurées ({{ detail.healthInsuredPersons.length }})
                  </h3>
                  <div class="persons-list">
                    <div
                      v-for="(p, i) in detail.healthInsuredPersons"
                      :key="i"
                      class="person-card"
                    >
                      <div class="person-avatar">{{ personInitials(p.name) }}</div>
                      <div class="person-info">
                        <b class="person-name">{{ p.name }}</b>
                        <span class="person-type">{{ p.type }}</span>
                        <div class="person-meta">
                          <span v-if="p.birthDate">{{ fmtDate(p.birthDate) }}</span>
                          <span v-if="p.gender">{{ p.gender }}</span>
                          <span v-if="p.cmuNumber">CMU : {{ p.cmuNumber }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <!-- ── 4. Paiements & versements ───────────────────────── -->
                <section class="ps">
                  <h3 class="ps-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                      <rect x="1" y="4" width="22" height="16" rx="2"/>
                      <line x1="1" y1="10" x2="23" y2="10"/>
                    </svg>
                    Paiements &amp; versements
                  </h3>

                  <!-- Mode unique -->
                  <template v-if="!detail.paymentMode || detail.paymentMode === 'once'">
                    <div class="pay-once-card">
                      <div class="poc-row">
                        <span class="poc-lbl">Montant payé</span>
                        <b class="poc-val poc-val--green">{{ fmtCurrency(detail.premiumPaid) }}</b>
                      </div>
                      <div class="poc-row" v-if="detail.paidAt">
                        <span class="poc-lbl">Date de paiement</span>
                        <b class="poc-val">{{ fmtDate(detail.paidAt) }}</b>
                      </div>
                      <div class="poc-row" v-if="detail.waveTransactionId">
                        <span class="poc-lbl">Transaction Wave</span>
                        <b class="poc-val mono">{{ detail.waveTransactionId }}</b>
                      </div>
                      <div class="poc-row">
                        <span class="poc-lbl">Statut Wave</span>
                        <span :class="['wave-st', waveStatusCls(detail.waveStatus)]">
                          {{ waveStatusLbl(detail.waveStatus) }}
                        </span>
                      </div>
                    </div>
                  </template>

                  <!-- Mode échelonné -->
                  <template v-else>
                    <!-- Résumé -->
                    <div class="inst-summary" v-if="detail.installmentStats">
                      <div class="inst-sum-tile inst-sum-tile--blue">
                        <span class="ist-val">{{ detail.installmentStats.paid }}</span>
                        <span class="ist-lbl">Payés</span>
                      </div>
                      <div class="inst-sum-tile inst-sum-tile--orange">
                        <span class="ist-val">{{ detail.installmentStats.overdue }}</span>
                        <span class="ist-lbl">En retard</span>
                      </div>
                      <div class="inst-sum-tile inst-sum-tile--gray">
                        <span class="ist-val">{{ detail.installmentStats.pending }}</span>
                        <span class="ist-lbl">À venir</span>
                      </div>
                      <div class="inst-sum-tile inst-sum-tile--green">
                        <span class="ist-val">{{ fmtCurrency(detail.installmentStats.totalAmountPaid) }}</span>
                        <span class="ist-lbl">Collecté</span>
                      </div>
                      <div class="inst-sum-tile inst-sum-tile--purple">
                        <span class="ist-val">{{ fmtCurrency(detail.installmentStats.totalAmountRemaining) }}</span>
                        <span class="ist-lbl">Restant</span>
                      </div>
                    </div>

                    <!-- Barre de progression -->
                    <div class="inst-prog-wrap">
                      <div class="inst-prog-bar-bg">
                        <div
                          class="inst-prog-bar-fill"
                          :style="{ width: installmentProgress + '%' }"
                        />
                      </div>
                      <span class="inst-prog-label">
                        {{ detail.installmentStats?.paid ?? 0 }} / {{ detail.installments.length }} versements payés
                      </span>
                    </div>

                    <!-- Infos montants -->
                    <div class="inst-amounts">
                      <div class="ia-row">
                        <span>Prime effective</span>
                        <b>{{ fmtCurrency(detail.effectivePremium) }}</b>
                      </div>
                      <div class="ia-row">
                        <span>Versement initial ({{ detail.upfrontPercent }}%)</span>
                        <b>{{ fmtCurrency(detail.upfrontAmount) }}</b>
                      </div>
                      <div class="ia-row">
                        <span>{{ detail.installmentCount }} mensualités</span>
                        <b>{{ fmtCurrency(detail.monthlyInstallment) }}/mois</b>
                      </div>
                    </div>

                    <!-- Tableau échéancier -->
                    <div class="inst-table-wrap">
                      <table class="inst-table">
                        <thead>
                          <tr>
                            <th>Versement</th>
                            <th>Échéance</th>
                            <th>Montant</th>
                            <th>Statut</th>
                            <th>Payé le</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr
                            v-for="inst in detail.installments"
                            :key="inst.id"
                            :class="['itr', `itr--${inst.status.toLowerCase()}`]"
                          >
                            <td>
                              <b>{{ inst.monthNumber === 0 ? 'Versement initial' : `Mensualité ${inst.monthNumber}` }}</b>
                            </td>
                            <td>{{ fmtDate(inst.dueDate) }}</td>
                            <td><b>{{ fmtCurrency(inst.amount) }}</b></td>
                            <td>
                              <span :class="['inst-badge', `inst-badge--${inst.status.toLowerCase()}`]">
                                {{ instStatusLabel(inst.status) }}
                              </span>
                            </td>
                            <td class="cell-date">{{ inst.paidAt ? fmtDate(inst.paidAt) : '—' }}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </template>
                </section>

              </template>
            </div>
            <!-- /panel-body -->

          </div><!-- /panel-drawer -->
        </div><!-- /panel-overlay -->
      </Transition>
    </Teleport>

  </div><!-- /cv -->
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import * as XLSX from 'xlsx';
import {
  adminService,
  type Subscription,
  type ContractDetail,
  type Product,
} from '@/services/admin.service';

// ── Types ─────────────────────────────────────────────────────────────────────
type TabValue = 'active' | 'pending';

// ── Constants ─────────────────────────────────────────────────────────────────
const ACTIVE_STATUSES = [
  { value: 'ACTIVE',          label: 'Actif' },
  { value: 'SUSPENDED',       label: 'Suspendu' },
  { value: 'EXPIRED',         label: 'Expiré' },
  { value: 'CANCELLED',       label: 'Résilié' },
  { value: 'PENDING_PAYMENT', label: 'En attente de paiement' },
];

const STATUS_LABELS: Record<string, string> = {
  ACTIVE:                 'Actif',
  SUSPENDED:              'Suspendu',
  EXPIRED:                'Expiré',
  CANCELLED:              'Résilié',
  PENDING_PAYMENT:        'En attente paiement',
  PENDING_MEDICAL_REVIEW: 'Révision médicale',
  DRAFT:                  'Brouillon',
};

const FREQ_LABELS: Record<string, string> = {
  MONTHLY: 'Mensuelle', QUARTERLY: 'Trimestrielle',
  SEMI_ANNUAL: 'Semestrielle', ANNUAL: 'Annuelle',
};

// ── State ─────────────────────────────────────────────────────────────────────
const contracts  = ref<Subscription[]>([]);
const products   = ref<Product[]>([]);
const loading    = ref(true);
const meta       = ref<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
const currentTab = ref<TabValue>('active');
const pendingCount = ref(0);

const filters = reactive({ search: '', productId: '', status: '', dateFrom: '', dateTo: '' });
const hasFilters = computed(
  () => filters.search || filters.productId || filters.status || filters.dateFrom || filters.dateTo,
);

const TABS = computed(() => [
  { value: 'active'  as TabValue, icon: '📋', label: 'Contrats émis',            count: currentTab.value === 'active' ? meta.value?.total : undefined },
  { value: 'pending' as TabValue, icon: '⏳', label: 'En attente de validation', count: pendingCount.value },
]);

// ── Panneau détail ────────────────────────────────────────────────────────────
const panelOpen        = ref(false);
const selectedContract = ref<Subscription | null>(null);
const detail           = ref<ContractDetail | null>(null);
const detailLoading    = ref(false);

const installmentProgress = computed(() => {
  if (!detail.value?.installmentStats) return 0;
  const s = detail.value.installmentStats;
  return s.total > 0 ? Math.round((s.paid / s.total) * 100) : 0;
});

// ── Chargement ────────────────────────────────────────────────────────────────
let searchTimer: ReturnType<typeof setTimeout>;
const onSearchInput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => load(1), 350);
};

async function load(page = 1) {
  loading.value = true;
  try {
    const res = await adminService.listContracts({
      page, limit: 20,
      search:    filters.search    || undefined,
      productId: filters.productId || undefined,
      status:    filters.status    || undefined,
      dateFrom:  filters.dateFrom  || undefined,
      dateTo:    filters.dateTo    || undefined,
      view:      currentTab.value,
    });
    contracts.value = res.data;
    meta.value      = res.meta;
  } finally {
    loading.value = false;
  }
}

async function loadPendingCount() {
  try {
    const r = await adminService.listContracts({ page: 1, limit: 1, view: 'pending' });
    pendingCount.value = r.meta.total;
  } catch { /* non-bloquant */ }
}

function switchTab(tab: TabValue) {
  currentTab.value = tab;
  filters.status   = ''; // reset statut filtre (n'existe pas en mode pending)
  load(1);
}

function resetFilters() {
  filters.search = '';
  filters.productId = '';
  filters.status = '';
  filters.dateFrom = '';
  filters.dateTo = '';
  load(1);
}

// ── Panneau détail ────────────────────────────────────────────────────────────
async function openPanel(c: Subscription) {
  selectedContract.value = c;
  panelOpen.value        = true;
  detail.value           = null;
  detailLoading.value    = true;
  document.body.style.overflow = 'hidden';
  try {
    const res = await adminService.getContractDetail(c.id);
    detail.value = res.data;
  } catch {
    detail.value = null;
  } finally {
    detailLoading.value = false;
  }
}

function closePanel() {
  panelOpen.value      = false;
  selectedContract.value = null;
  detail.value         = null;
  document.body.style.overflow = '';
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const currency = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
function fmtCurrency(v: string | number | null | undefined): string {
  if (v == null || v === '') return '—';
  return currency.format(Number(v)) + ' FCFA';
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function statusLabel(s: string) { return STATUS_LABELS[s] ?? s; }
function fmtFreq(f: string)     { return FREQ_LABELS[f] ?? f; }

function instStatusLabel(s: string): string {
  const m: Record<string, string> = { PAID: 'Payé', OVERDUE: 'En retard', PENDING: 'À venir' };
  return m[s] ?? s;
}

function waveStatusLbl(s: string | null): string {
  const m: Record<string, string> = { SUCCESS: 'Confirmé', FAILED: 'Échoué', PENDING: 'En attente', CANCELLED: 'Annulé' };
  return s ? (m[s] ?? s) : 'Test';
}

function waveStatusCls(s: string | null): string {
  const m: Record<string, string> = { SUCCESS: 'ws--success', FAILED: 'ws--failed', PENDING: 'ws--pending', CANCELLED: 'ws--cancelled' };
  return s ? (m[s] ?? 'ws--default') : 'ws--test';
}

function personInitials(name: string): string {
  return name.split(' ').slice(0, 2).map(w => w[0] ?? '').join('').toUpperCase();
}

// ── Export Excel ──────────────────────────────────────────────────────────────
function exportExcel() {
  const rows = contracts.value.map(c => ({
    'N° Contrat':      c.contractNumber ?? '',
    'Souscripteur':    c.subscriberName,
    'Tél.':           c.subscriberPhone,
    'Assuré':          c.insuredName,
    'Produit':         c.product.name,
    'Formule':         c.formula.name,
    'Prime (XOF)':     c.premiumPaid ? Number(c.premiumPaid) : '',
    'Mode':            c.paymentMode === 'installment' ? 'Échelonné' : 'Unique',
    'Statut':          statusLabel(c.status),
    'Début':           c.startDate  ? fmtDate(c.startDate)  : '',
    'Fin':             c.endDate    ? fmtDate(c.endDate)    : '',
    'Payé le':         c.paidAt     ? fmtDate(c.paidAt)     : '',
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [
    { wch: 18 }, { wch: 24 }, { wch: 14 }, { wch: 24 },
    { wch: 16 }, { wch: 20 }, { wch: 14 }, { wch: 12 },
    { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, currentTab.value === 'pending' ? 'En attente' : 'Contrats');
  XLSX.writeFile(wb, `contrats_${currentTab.value}_${new Date().toISOString().slice(0, 10)}.xlsx`);
}

// ── Init ──────────────────────────────────────────────────────────────────────
onMounted(async () => {
  const [, prods] = await Promise.all([load(1), adminService.listProducts()]);
  products.value = prods.data;
  loadPendingCount();
});
</script>

<style scoped>
/* ── Layout ──────────────────────────────────────────────────────────────── */
.cv { display: grid; gap: var(--space-5); }

.cv-header {
  display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-4);
}
.cv-title { margin: 0; font-size: 1.5rem; color: #004B9C; font-weight: var(--font-bold); }
.cv-sub   { margin: var(--space-1) 0 0; color: var(--color-text-secondary); font-size: var(--text-sm); }

.btn-export {
  display: inline-flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: #217346; color: white;
  border: none; border-radius: var(--radius-md);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  cursor: pointer; white-space: nowrap; flex-shrink: 0;
  transition: background .15s;
}
.btn-export:hover:not(:disabled) { background: #185c38; }
.btn-export:disabled { opacity: .4; cursor: not-allowed; }

/* ── Tabs ────────────────────────────────────────────────────────────────── */
.tabs-bar {
  display: flex; gap: var(--space-1);
  border-bottom: 2px solid var(--color-border);
  padding-bottom: 0;
}
.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  border: none; background: transparent;
  font-size: var(--text-sm); font-weight: var(--font-medium);
  color: var(--color-text-secondary);
  cursor: pointer; border-radius: var(--radius-md) var(--radius-md) 0 0;
  margin-bottom: -2px;
  border-bottom: 2px solid transparent;
  transition: color .15s, border-color .15s;
}
.tab-btn:hover { color: var(--color-text); }
.tab-btn--active {
  color: #004B9C;
  border-bottom-color: #004B9C;
  font-weight: var(--font-semibold);
}
.tab-icon  { font-size: .9rem; }
.tab-count {
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 20px; height: 20px; padding: 0 6px;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: 100px; font-size: .7rem; font-weight: var(--font-bold);
  color: var(--color-text-secondary);
}
.tab-count--warn { background: #FEF3C7; border-color: #F59E0B; color: #92400E; }

/* ── Filtres ─────────────────────────────────────────────────────────────── */
.filters-bar {
  display: flex; gap: var(--space-3); flex-wrap: wrap; align-items: center;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
}
.search-wrap { position: relative; flex: 1; min-width: 220px; }
.si {
  position: absolute; left: 10px; top: 50%; transform: translateY(-50%);
  width: 15px; height: 15px; color: var(--color-text-secondary); pointer-events: none;
}
.search-input {
  width: 100%; padding: var(--space-2) var(--space-3) var(--space-2) 32px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text);
}
.search-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px var(--color-primary-light); }
.flt-sel {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-bg); color: var(--color-text); cursor: pointer;
}
.flt-sel:focus { outline: none; border-color: var(--color-primary); }
.date-range { display: flex; align-items: center; gap: var(--space-2); }
.date-sep   { color: var(--color-text-secondary); font-size: var(--text-xs); }
.btn-reset {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: transparent; cursor: pointer;
  color: var(--color-text-secondary); transition: all .15s;
}
.btn-reset:hover { border-color: var(--color-error); color: var(--color-error); }

/* ── Compteur ────────────────────────────────────────────────────────────── */
.results-count {
  display: flex; align-items: center; gap: var(--space-3);
  font-size: var(--text-sm); color: var(--color-text-secondary);
}
.pending-hint {
  background: #FEF3C7; color: #92400E;
  padding: 2px 10px; border-radius: 100px;
  font-size: var(--text-xs); font-weight: var(--font-semibold);
}

/* ── Table ───────────────────────────────────────────────────────────────── */
.table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}
.table-loading {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: 3rem;
  color: var(--color-text-secondary); font-size: var(--text-sm);
}
.data-table { width: 100%; border-collapse: collapse; }
.data-table thead tr { background: var(--color-bg); }
.data-table th {
  padding: var(--space-3) var(--space-4);
  text-align: left; font-size: .7rem; font-weight: var(--font-semibold);
  color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: .05em;
  border-bottom: 1px solid var(--color-border); white-space: nowrap;
}
.data-table td {
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-sm); color: var(--color-text);
  border-bottom: 1px solid var(--color-border); vertical-align: middle;
}
.data-table tbody tr:last-child td { border-bottom: none; }
.tr-clickable { cursor: pointer; }
.tr-clickable:hover td { background: #F0F7FF; }
.tr-pending:hover td   { background: #FFFBEB; }

.cell-name  { margin: 0; font-weight: var(--font-semibold); }
.cell-sub   { margin: 2px 0 0; font-size: var(--text-xs); color: var(--color-text-secondary); }
.cell-date  { color: var(--color-text-secondary); white-space: nowrap; font-size: var(--text-xs); }
.cell-empty { color: var(--color-text-secondary); }

.contract-num {
  font-family: monospace; font-size: var(--text-sm); font-weight: var(--font-bold);
  color: var(--color-primary); background: var(--color-primary-light);
  padding: 2px 8px; border-radius: 4px;
}
.product-badge {
  display: inline-block; padding: 2px 8px;
  border-radius: 100px; font-size: var(--text-xs); font-weight: var(--font-medium);
}
.premium { font-weight: var(--font-semibold); color: #059669; }

.mode-badge {
  display: inline-block; padding: 2px 8px;
  border-radius: 100px; font-size: .68rem; font-weight: var(--font-semibold);
}
.mode-badge--once { background: #EFF6FF; color: #1D4ED8; }
.mode-badge--inst { background: #F5F3FF; color: #6D28D9; }

.status-badge {
  display: inline-block; padding: 2px 10px;
  border-radius: 100px; font-size: var(--text-xs); font-weight: var(--font-semibold);
}
.st--active                { background: #D1FAE5; color: #065F46; }
.st--suspended             { background: #FEF3C7; color: #92400E; }
.st--expired               { background: #F1F5F9; color: #64748B; }
.st--cancelled             { background: #FEE2E2; color: #991B1B; }
.st--pending_payment       { background: #EDE9FE; color: #5B21B6; }
.st--pending_medical_review { background: #FFF7ED; color: #C2410C; }
.st--draft                 { background: #F1F5F9; color: #94A3B8; }

.btn-detail {
  display: inline-flex; align-items: center; justify-content: center;
  width: 28px; height: 28px;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: var(--color-bg); color: var(--color-text-secondary);
  cursor: pointer; transition: all .15s;
}
.btn-detail:hover { border-color: var(--color-primary); color: var(--color-primary); background: var(--color-primary-light); }

/* ── Empty ───────────────────────────────────────────────────────────────── */
.empty-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: var(--space-4); padding: 3rem;
  color: var(--color-text-secondary);
}
.empty-state svg { opacity: .35; color: var(--color-primary); }
.empty-state p   { margin: 0; font-size: var(--text-sm); }

/* ── Pagination ──────────────────────────────────────────────────────────── */
.pagination { display: flex; align-items: center; justify-content: center; gap: var(--space-4); }
.page-btn {
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  font-size: var(--text-sm); background: var(--color-surface); cursor: pointer;
  color: var(--color-text); transition: all .15s;
}
.page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.page-info { font-size: var(--text-sm); color: var(--color-text); }

.loader {
  width: 20px; height: 20px;
  border: 2px solid var(--gray-200, #E2E8F0); border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ────────────────────────────────────────────────────────────────────────── */
/* PANNEAU DÉTAIL (slide-over)                                                */
/* ────────────────────────────────────────────────────────────────────────── */

.panel-overlay {
  position: fixed; inset: 0; z-index: 1000;
  background: rgba(15, 23, 42, .45);
  display: flex; align-items: stretch; justify-content: flex-end;
}
.panel-drawer {
  width: min(560px, 95vw);
  height: 100vh;
  background: var(--color-surface);
  display: flex; flex-direction: column;
  box-shadow: -4px 0 32px rgba(0,0,0,.18);
  overflow: hidden;
}

/* Transition slide */
.panel-slide-enter-active  { transition: transform .3s cubic-bezier(.16,1,.3,1), opacity .2s; }
.panel-slide-leave-active  { transition: transform .25s ease, opacity .2s; }
.panel-slide-enter-from    { transform: translateX(100%); opacity: 0; }
.panel-slide-leave-to      { transform: translateX(100%); opacity: 0; }

/* En-tête panneau */
.panel-head {
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-bg);
  flex-shrink: 0;
}
.panel-head-info { display: flex; flex-direction: column; gap: var(--space-2); min-width: 0; }
.panel-product-chip {
  display: inline-block; padding: 2px 10px;
  border-radius: 100px; font-size: .7rem; font-weight: var(--font-semibold);
  width: fit-content;
}
.panel-title {
  margin: 0; font-size: 1.1rem; font-weight: var(--font-bold);
  color: var(--color-text); font-family: monospace; letter-spacing: .03em;
}
.panel-close {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; flex-shrink: 0;
  border: 1px solid var(--color-border); border-radius: var(--radius-md);
  background: transparent; cursor: pointer; color: var(--color-text-secondary);
  transition: all .15s; margin-top: 2px;
}
.panel-close:hover { border-color: var(--color-error); color: var(--color-error); background: #FEE2E2; }

/* Corps panneau */
.panel-body {
  flex: 1; overflow-y: auto;
  padding: var(--space-5) var(--space-6);
  display: flex; flex-direction: column; gap: var(--space-5);
}

/* Loader détail */
.detail-loading {
  display: flex; align-items: center; justify-content: center;
  gap: var(--space-3); padding: 3rem;
  color: var(--color-text-secondary); font-size: var(--text-sm);
}

/* Sections panneau */
.ps {
  display: flex; flex-direction: column; gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}
.ps-title {
  display: flex; align-items: center; gap: var(--space-2);
  margin: 0; font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-text); text-transform: uppercase; letter-spacing: .04em;
}
.ps-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--space-3);
}
.ps-field { display: flex; flex-direction: column; gap: 2px; }
.pf-lbl   { font-size: var(--text-xs); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: .03em; }
.pf-val   { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.mono     { font-family: monospace; font-size: .75rem; color: #004B9C; }

/* Note révision médicale */
.review-note {
  display: flex; align-items: flex-start; gap: var(--space-2);
  padding: var(--space-3); background: #FFF7ED;
  border: 1px solid #FED7AA; border-radius: var(--radius-md);
  font-size: var(--text-xs); color: #92400E;
}

/* Chip client */
.client-chip {
  display: flex; align-items: center; flex-wrap: wrap; gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: var(--radius-md);
  font-size: var(--text-xs); color: #1D4ED8;
}
.client-chip--none { background: #F1F5F9; border-color: var(--color-border); color: var(--color-text-secondary); }
.client-email { color: #64748B; }

/* Personnes assurées */
.persons-list { display: flex; flex-direction: column; gap: var(--space-3); }
.person-card  {
  display: flex; align-items: flex-start; gap: var(--space-3);
  padding: var(--space-3);
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.person-avatar {
  width: 36px; height: 36px; flex-shrink: 0;
  border-radius: 50%; background: #DBEAFE; color: #1D4ED8;
  display: flex; align-items: center; justify-content: center;
  font-size: .75rem; font-weight: var(--font-bold);
}
.person-info  { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.person-name  { font-size: var(--text-sm); font-weight: var(--font-semibold); }
.person-type  { font-size: var(--text-xs); color: #6D28D9; font-weight: var(--font-medium); }
.person-meta  { display: flex; gap: var(--space-2); flex-wrap: wrap; font-size: var(--text-xs); color: var(--color-text-secondary); }

/* Paiement unique */
.pay-once-card {
  display: flex; flex-direction: column; gap: var(--space-2);
  padding: var(--space-4);
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.poc-row   { display: flex; justify-content: space-between; align-items: center; }
.poc-lbl   { font-size: var(--text-xs); color: var(--color-text-secondary); }
.poc-val   { font-size: var(--text-sm); font-weight: var(--font-semibold); }
.poc-val--green { color: #059669; font-size: 1rem; }

/* Statut Wave */
.wave-st   { display: inline-block; padding: 2px 8px; border-radius: 100px; font-size: .7rem; font-weight: var(--font-semibold); }
.ws--success  { background: #D1FAE5; color: #065F46; }
.ws--failed   { background: #FEE2E2; color: #991B1B; }
.ws--pending  { background: #FEF3C7; color: #92400E; }
.ws--cancelled { background: #F1F5F9; color: #64748B; }
.ws--test     { background: #F5F3FF; color: #6D28D9; }

/* Résumé versements échelonnés */
.inst-summary {
  display: flex; gap: var(--space-2); flex-wrap: wrap;
}
.inst-sum-tile {
  flex: 1; min-width: 70px;
  padding: var(--space-3) var(--space-3);
  border-radius: var(--radius-md);
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  border: 1px solid transparent;
}
.ist-val { font-size: .95rem; font-weight: var(--font-bold); }
.ist-lbl { font-size: .65rem; text-transform: uppercase; letter-spacing: .04em; font-weight: var(--font-semibold); }

.inst-sum-tile--blue   { background: #EFF6FF; border-color: #BFDBFE; }
.inst-sum-tile--blue   .ist-val { color: #1D4ED8; }
.inst-sum-tile--blue   .ist-lbl { color: #3B82F6; }

.inst-sum-tile--orange { background: #FFF7ED; border-color: #FED7AA; }
.inst-sum-tile--orange .ist-val { color: #C2410C; }
.inst-sum-tile--orange .ist-lbl { color: #F97316; }

.inst-sum-tile--gray   { background: #F8FAFC; border-color: var(--color-border); }
.inst-sum-tile--gray   .ist-val { color: var(--color-text); }
.inst-sum-tile--gray   .ist-lbl { color: var(--color-text-secondary); }

.inst-sum-tile--green  { background: #F0FDF4; border-color: #BBF7D0; }
.inst-sum-tile--green  .ist-val { color: #059669; font-size: .78rem; }
.inst-sum-tile--green  .ist-lbl { color: #10B981; }

.inst-sum-tile--purple { background: #F5F3FF; border-color: #DDD6FE; }
.inst-sum-tile--purple .ist-val { color: #7C3AED; font-size: .78rem; }
.inst-sum-tile--purple .ist-lbl { color: #8B5CF6; }

/* Barre de progression */
.inst-prog-wrap  { display: flex; flex-direction: column; gap: var(--space-1); }
.inst-prog-bar-bg {
  height: 8px; background: #E2E8F0; border-radius: 100px; overflow: hidden;
}
.inst-prog-bar-fill {
  height: 100%; background: linear-gradient(90deg, #3B82F6, #10B981);
  border-radius: 100px; transition: width .6s ease;
}
.inst-prog-label { font-size: var(--text-xs); color: var(--color-text-secondary); }

/* Infos montants */
.inst-amounts {
  display: flex; flex-direction: column; gap: var(--space-1);
  padding: var(--space-3) var(--space-4);
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}
.ia-row {
  display: flex; justify-content: space-between; align-items: center;
  font-size: var(--text-xs); color: var(--color-text-secondary);
  padding: var(--space-1) 0;
  border-bottom: 1px solid var(--color-border);
}
.ia-row:last-child { border-bottom: none; }
.ia-row b { color: var(--color-text); font-weight: var(--font-semibold); }

/* Tableau échéancier */
.inst-table-wrap { overflow-x: auto; border-radius: var(--radius-md); border: 1px solid var(--color-border); }
.inst-table { width: 100%; border-collapse: collapse; font-size: var(--text-xs); }
.inst-table thead tr { background: var(--color-bg); }
.inst-table th {
  padding: var(--space-2) var(--space-3);
  text-align: left; font-weight: var(--font-semibold);
  color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: .04em;
  border-bottom: 1px solid var(--color-border);
}
.inst-table td {
  padding: var(--space-2) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}
.inst-table .itr:last-child td { border-bottom: none; }
.itr--paid    td { background: #F0FDF4; }
.itr--overdue td { background: #FEF2F2; }
.itr--pending td { background: transparent; }

.inst-badge {
  display: inline-block; padding: 2px 8px;
  border-radius: 100px; font-size: .68rem; font-weight: var(--font-semibold);
}
.inst-badge--paid    { background: #D1FAE5; color: #065F46; }
.inst-badge--overdue { background: #FEE2E2; color: #991B1B; }
.inst-badge--pending { background: #EFF6FF; color: #1D4ED8; }
</style>
