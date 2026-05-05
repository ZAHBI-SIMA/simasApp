<template>
  <div class="pipeline-page">

    <!-- ── En-tête ─────────────────────────────────────────────────────────── -->
    <div class="pipeline-header">
      <div class="pipeline-header-left">
        <h1 class="pipeline-title">Versements échelonnés</h1>
        <p class="pipeline-subtitle">Suivi en temps réel des paiements échelonnés</p>
      </div>
      <div class="pipeline-header-right">
        <button class="btn-refresh" @click="load" :class="{ spinning: loading }">
          <span class="btn-refresh-icon">↻</span> Actualiser
        </button>
      </div>
    </div>

    <!-- ── Filtres ──────────────────────────────────────────────────────────── -->
    <div class="pipeline-filters">
      <div class="filter-search">
        <span class="filter-search-icon">🔍</span>
        <input
          v-model="search"
          type="text"
          placeholder="Rechercher un client, contrat…"
          class="filter-input"
          @input="debouncedLoad"
        />
      </div>
      <select v-model="filterStatus" class="filter-select" @change="load">
        <option value="">Tous les statuts</option>
        <option value="PENDING">En attente</option>
        <option value="OVERDUE">En retard</option>
        <option value="PAID">Payés</option>
      </select>
      <input
        v-model="filterMonth"
        type="month"
        class="filter-select"
        @change="load"
      />
      <div class="view-toggle">
        <button :class="{ active: view === 'kanban' }" @click="view = 'kanban'">⬛ Kanban</button>
        <button :class="{ active: view === 'list'   }" @click="view = 'list'">☰ Liste</button>
      </div>
    </div>

    <!-- ── KPIs ─────────────────────────────────────────────────────────────── -->
    <div class="kpi-row" v-if="stats">
      <div class="kpi-card kpi-card--blue">
        <div class="kpi-icon">📋</div>
        <div class="kpi-body">
          <span class="kpi-value">{{ stats.activeSubscriptions }}</span>
          <span class="kpi-label">Contrats actifs échelonnés</span>
        </div>
      </div>
      <div class="kpi-card kpi-card--amber">
        <div class="kpi-icon">🗓️</div>
        <div class="kpi-body">
          <span class="kpi-value">{{ fmtAmount(stats.pendingThisMonth) }}</span>
          <span class="kpi-label">À collecter ce mois</span>
        </div>
      </div>
      <div class="kpi-card kpi-card--red">
        <div class="kpi-icon">⚠️</div>
        <div class="kpi-body">
          <span class="kpi-value">{{ stats.overdueCount }}</span>
          <span class="kpi-label">Versements en retard</span>
          <span v-if="stats.urgentCount" class="kpi-badge">{{ stats.urgentCount }} relance J-7</span>
        </div>
      </div>
      <div class="kpi-card kpi-card--green">
        <div class="kpi-icon">✅</div>
        <div class="kpi-body">
          <span class="kpi-value">{{ fmtAmount(stats.collectedTotal) }}</span>
          <span class="kpi-label">Total collecté</span>
        </div>
      </div>
    </div>

    <!-- ── Skeleton / Loader ────────────────────────────────────────────────── -->
    <div v-if="loading" class="pipeline-loading">
      <div class="skeleton-card" v-for="i in 6" :key="i"></div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- VUE KANBAN                                                            -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div v-else-if="view === 'kanban'" class="kanban-board">

      <!-- Colonne À venir -->
      <div class="kanban-col">
        <div class="kanban-col-header kanban-col-header--blue">
          <span class="col-dot col-dot--blue"></span>
          <span class="col-title">À venir</span>
          <span class="col-count">{{ columns.upcoming.length }}</span>
        </div>
        <div class="kanban-cards">
          <InstallmentCard
            v-for="s in columns.upcoming" :key="s.id"
            :schedule="s"
            color="blue"
            @mark-paid="markPaid"
            @remind="remind"
          />
          <p v-if="!columns.upcoming.length" class="col-empty">Aucune échéance à venir</p>
        </div>
      </div>

      <!-- Colonne Relance J-7 -->
      <div class="kanban-col">
        <div class="kanban-col-header kanban-col-header--amber">
          <span class="col-dot col-dot--amber"></span>
          <span class="col-title">Relance J-7</span>
          <span class="col-count col-count--amber">{{ columns.urgent.length }}</span>
        </div>
        <div class="kanban-cards">
          <InstallmentCard
            v-for="s in columns.urgent" :key="s.id"
            :schedule="s"
            color="amber"
            @mark-paid="markPaid"
            @remind="remind"
          />
          <p v-if="!columns.urgent.length" class="col-empty">Aucune relance urgente</p>
        </div>
      </div>

      <!-- Colonne En retard -->
      <div class="kanban-col">
        <div class="kanban-col-header kanban-col-header--red">
          <span class="col-dot col-dot--red"></span>
          <span class="col-title">En retard</span>
          <span class="col-count col-count--red">{{ columns.overdue.length }}</span>
        </div>
        <div class="kanban-cards">
          <InstallmentCard
            v-for="s in columns.overdue" :key="s.id"
            :schedule="s"
            color="red"
            @mark-paid="markPaid"
            @remind="remind"
          />
          <p v-if="!columns.overdue.length" class="col-empty">Aucun versement en retard 🎉</p>
        </div>
      </div>

      <!-- Colonne Payés -->
      <div class="kanban-col">
        <div class="kanban-col-header kanban-col-header--green">
          <span class="col-dot col-dot--green"></span>
          <span class="col-title">Payés</span>
          <span class="col-count col-count--green">{{ columns.paid.length }}</span>
        </div>
        <div class="kanban-cards">
          <InstallmentCard
            v-for="s in columns.paid" :key="s.id"
            :schedule="s"
            color="green"
            @mark-paid="markPaid"
            @remind="remind"
          />
          <p v-if="!columns.paid.length" class="col-empty">Aucun versement payé</p>
        </div>
      </div>
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <!-- VUE LISTE (par souscription + timeline des échéances)                 -->
    <!-- ══════════════════════════════════════════════════════════════════════ -->
    <div v-else class="list-view">
      <p v-if="!subscriptionGroups.length" class="list-empty">Aucune souscription échelonnée trouvée.</p>

      <div v-for="sub in subscriptionGroups" :key="sub.id" class="sub-row">
        <!-- En-tête de la souscription -->
        <div class="sub-row-header">
          <div class="sub-row-avatar" :style="{ background: sub.product?.accentColor ?? '#14B8A6' }">
            {{ initials(sub.subscriberName) }}
          </div>
          <div class="sub-row-info">
            <div class="sub-row-name">{{ sub.subscriberName }}</div>
            <div class="sub-row-meta">
              <span class="sub-tag">{{ sub.contractNumber ?? 'Sans contrat' }}</span>
              <span class="sub-tag sub-tag--product" :style="{ background: (sub.product?.accentColor ?? '#14B8A6') + '22', color: sub.product?.accentColor ?? '#14B8A6' }">
                {{ sub.product?.name }}
              </span>
              <span class="sub-tag">{{ sub.formula?.name }}</span>
            </div>
          </div>
          <div class="sub-row-right">
            <div class="sub-row-amount">{{ fmtAmount(Number(sub.effectivePremium ?? 0)) }}</div>
            <div class="sub-row-count">
              {{ paidCount(sub.installments) }}/{{ sub.installments.length }} versements
            </div>
            <div class="sub-row-progress-bar">
              <div
                class="sub-row-progress-fill"
                :style="{ width: progressPct(sub.installments) + '%', background: sub.product?.accentColor ?? '#14B8A6' }"
              ></div>
            </div>
          </div>
        </div>

        <!-- Timeline des échéances -->
        <div class="timeline">
          <div
            v-for="inst in sub.installments"
            :key="inst.id"
            class="timeline-step"
            :class="`timeline-step--${instColor(inst)}`"
          >
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <span class="timeline-date">{{ fmtDateShort(inst.dueDate) }}</span>
              <span class="timeline-amount">{{ fmtAmount(inst.amount) }}</span>
              <span class="timeline-status">{{ instLabel(inst) }}</span>
              <div v-if="inst.status !== 'PAID'" class="timeline-actions">
                <button class="tl-btn tl-btn--pay" @click="markPaid(inst.id)" :disabled="busy === inst.id">✓ Payé</button>
                <button class="tl-btn tl-btn--remind" @click="remind(inst.id)" :disabled="busy === inst.id">↩ Relancer</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Toast notifications ─────────────────────────────────────────────── -->
    <Transition name="toast">
      <div v-if="toast" class="toast" :class="`toast--${toast.type}`">
        {{ toast.msg }}
      </div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import api from '@/services/api';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Installment {
  id:          string;
  monthNumber: number;
  dueDate:     string;
  amount:      number;
  status:      'PENDING' | 'PAID' | 'OVERDUE';
  paidAt:      string | null;
}

interface SubInfo {
  id:               string;
  subscriberName:   string;
  subscriberPhone:  string;
  contractNumber:   string | null;
  status:           string;
  effectivePremium: number | null;
  installmentCount: number | null;
  monthlyInstallment: number | null;
  installmentLastDate: string | null;
  installments:     Installment[];
  product:          { name: string; accentColor: string; slug: string } | null;
  formula:          { name: string } | null;
}

interface Schedule {
  id:           string;
  monthNumber:  number;
  dueDate:      string;
  amount:       number;
  status:       'PENDING' | 'PAID' | 'OVERDUE';
  paidAt:       string | null;
  reminderSentAt: string | null;
  subscription: SubInfo;
}

interface Stats {
  activeSubscriptions: number;
  pendingThisMonth:    number;
  overdueCount:        number;
  collectedTotal:      number;
  urgentCount:         number;
}

// ── State ─────────────────────────────────────────────────────────────────────

const loading       = ref(true);
const schedules     = ref<Schedule[]>([]);
const stats         = ref<Stats | null>(null);
const search        = ref('');
const filterStatus  = ref('');
const filterMonth   = ref('');
const view          = ref<'kanban' | 'list'>('kanban');
const busy          = ref('');
const toast         = ref<{ msg: string; type: 'success' | 'error' } | null>(null);

let debounceTimer: ReturnType<typeof setTimeout>;

// ── Helpers ───────────────────────────────────────────────────────────────────

const NOW = new Date();
const IN7 = new Date(NOW.getTime() + 7 * 24 * 3600 * 1000);

function fmtAmount(n: number) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n)) + ' FCFA';
}
function fmtDateShort(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: '2-digit' });
}
function fmtDateFull(d: string) {
  return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}
function initials(name: string) {
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}
function daysFromNow(d: string) {
  const diff = Math.round((new Date(d).getTime() - NOW.getTime()) / (1000 * 3600 * 24));
  return diff;
}

function instColor(inst: Installment): string {
  if (inst.status === 'PAID')    return 'green';
  if (inst.status === 'OVERDUE') return 'red';
  const due = new Date(inst.dueDate);
  if (due <= IN7) return 'amber';
  return 'blue';
}
function instLabel(inst: Installment): string {
  if (inst.status === 'PAID')    return '✅ Payé';
  if (inst.status === 'OVERDUE') {
    const d = Math.abs(daysFromNow(inst.dueDate));
    return `⛔ En retard (${d}j)`;
  }
  const d = daysFromNow(inst.dueDate);
  if (d <= 7)  return `⏰ Dans ${d} jour${d > 1 ? 's' : ''}`;
  return `🔵 ${fmtDateFull(inst.dueDate)}`;
}

function paidCount(insts: Installment[]) {
  return insts.filter(i => i.status === 'PAID').length;
}
function progressPct(insts: Installment[]) {
  if (!insts.length) return 0;
  return Math.round((paidCount(insts) / insts.length) * 100);
}

// ── Colonnes Kanban ───────────────────────────────────────────────────────────

const columns = computed(() => {
  const upcoming: Schedule[] = [];
  const urgent:   Schedule[] = [];
  const overdue:  Schedule[] = [];
  const paid:     Schedule[] = [];

  for (const s of schedules.value) {
    if (s.status === 'PAID')    { paid.push(s);     continue; }
    if (s.status === 'OVERDUE') { overdue.push(s);  continue; }
    const due = new Date(s.dueDate);
    if (due >= NOW && due <= IN7) { urgent.push(s);   continue; }
    upcoming.push(s);
  }
  return { upcoming, urgent, overdue, paid };
});

// ── Groupes par souscription (vue liste) ─────────────────────────────────────

const subscriptionGroups = computed(() => {
  const map = new Map<string, SubInfo>();
  for (const s of schedules.value) {
    if (!map.has(s.subscription.id)) map.set(s.subscription.id, s.subscription);
  }
  return Array.from(map.values());
});

// ── API ───────────────────────────────────────────────────────────────────────

async function load() {
  loading.value = true;
  try {
    const params: Record<string, string> = {};
    if (search.value)       params.search = search.value;
    if (filterStatus.value) params.status = filterStatus.value;
    if (filterMonth.value)  params.month  = filterMonth.value;

    const res = await api.get('/admin/installments', { params });
    schedules.value = res.data.data.schedules;
    stats.value     = res.data.data.stats;
  } catch {
    showToast('Impossible de charger les données', 'error');
  } finally {
    loading.value = false;
  }
}

function debouncedLoad() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(load, 350);
}

async function markPaid(id: string) {
  busy.value = id;
  try {
    await api.patch(`/admin/installments/${id}/mark-paid`);
    showToast('Versement marqué comme payé ✅', 'success');
    await load();
  } catch {
    showToast('Erreur lors de la mise à jour', 'error');
  } finally {
    busy.value = '';
  }
}

async function remind(id: string) {
  busy.value = id;
  try {
    await api.post(`/admin/installments/${id}/remind`);
    showToast('Relance envoyée 📨', 'success');
    await load();
  } catch {
    showToast('Erreur lors de l\'envoi de la relance', 'error');
  } finally {
    busy.value = '';
  }
}

function showToast(msg: string, type: 'success' | 'error') {
  toast.value = { msg, type };
  setTimeout(() => { toast.value = null; }, 3500);
}

onMounted(load);
</script>

<!-- ─── Sous-composant InstallmentCard (inline) ────────────────────────────── -->
<script lang="ts">
import { defineComponent, h, PropType } from 'vue';

interface Schedule {
  id: string; monthNumber: number; dueDate: string; amount: number;
  status: string; paidAt: string | null; reminderSentAt: string | null;
  subscription: {
    subscriberName: string; subscriberPhone: string; contractNumber: string | null;
    installmentCount: number | null; product: { name: string; accentColor: string } | null;
  };
}

export const InstallmentCard = defineComponent({
  name: 'InstallmentCard',
  props: {
    schedule: { type: Object as PropType<Schedule>, required: true },
    color:    { type: String, default: 'blue' },
  },
  emits: ['mark-paid', 'remind'],
  setup(props, { emit }) {
    const NOW2 = new Date();
    function fmtAmt(n: number) { return new Intl.NumberFormat('fr-FR').format(n) + ' FCFA'; }
    function fmtD(d: string)   { return new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }); }
    function daysAgo(d: string){ return Math.round((NOW2.getTime() - new Date(d).getTime()) / (1000*3600*24)); }
    function daysLeft(d: string){ return Math.round((new Date(d).getTime() - NOW2.getTime()) / (1000*3600*24)); }

    return () => {
      const s = props.schedule;
      const sub = s.subscription;
      const clr = props.color;
      const isPaid = s.status === 'PAID';
      const isOver = s.status === 'OVERDUE';
      const overDays = isOver ? daysAgo(s.dueDate) : 0;
      const leftDays = (!isPaid && !isOver) ? daysLeft(s.dueDate) : 0;

      return h('div', { class: `icard icard--${clr}` }, [
        h('div', { class: 'icard-top' }, [
          h('div', { class: 'icard-avatar', style: { background: sub.product?.accentColor ?? '#14B8A6' } },
            sub.subscriberName.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase()
          ),
          h('div', { class: 'icard-info' }, [
            h('div', { class: 'icard-name' }, sub.subscriberName),
            h('div', { class: 'icard-contract' }, sub.contractNumber ?? '—'),
            sub.product ? h('div', {
              class: 'icard-product',
              style: { background: sub.product.accentColor + '22', color: sub.product.accentColor }
            }, sub.product.name) : null,
          ]),
          h('div', { class: 'icard-badge-wrap' }, [
            isPaid ? h('span', { class: 'badge badge--green' }, '✅ Payé')
            : isOver ? h('span', { class: 'badge badge--red' }, `⛔ ${overDays}j`)
            : leftDays <= 7 ? h('span', { class: 'badge badge--amber' }, `⏰ J-${leftDays}`)
            : h('span', { class: 'badge badge--blue' }, `${fmtD(s.dueDate)}`),
          ]),
        ]),
        h('div', { class: 'icard-amount' }, fmtAmt(s.amount)),
        h('div', { class: 'icard-meta' }, [
          h('span', `Versement ${s.monthNumber === 0 ? 'initial' : s.monthNumber + '/' + (sub.installmentCount ?? '?')}`),
          h('span', `Éch. : ${fmtD(s.dueDate)}`),
        ]),
        !isPaid ? h('div', { class: 'icard-actions' }, [
          h('button', {
            class: 'icard-btn icard-btn--pay',
            onClick: () => emit('mark-paid', s.id),
          }, '✓ Marquer payé'),
          h('button', {
            class: 'icard-btn icard-btn--remind',
            onClick: () => emit('remind', s.id),
          }, '↩ Relancer'),
        ]) : null,
      ]);
    };
  },
});

export default {};
</script>

<style scoped>
/* ══════════════════════════════════════════════════════════════════════════════
   PAGE
══════════════════════════════════════════════════════════════════════════════ */
.pipeline-page { padding: var(--space-6); display: flex; flex-direction: column; gap: var(--space-6); }

/* ── Header ─────────────────────────────────────────────────────────────────── */
.pipeline-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: var(--space-3); }
.pipeline-title  { font-size: 1.75rem; font-weight: 800; color: var(--color-text); margin: 0; letter-spacing: -.02em; }
.pipeline-subtitle { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 4px 0 0; }

.btn-refresh {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 16px; border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  background: white; font-size: var(--text-sm); font-weight: 600; color: var(--color-text-secondary);
  cursor: pointer; transition: all .15s;
}
.btn-refresh:hover { border-color: var(--color-primary); color: var(--color-primary); }
.btn-refresh-icon { display: inline-block; transition: transform .5s; }
.btn-refresh.spinning .btn-refresh-icon { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Filtres ─────────────────────────────────────────────────────────────────── */
.pipeline-filters {
  display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap;
  padding: var(--space-4); background: white;
  border: 1px solid var(--color-border); border-radius: var(--radius-xl);
}
.filter-search { position: relative; flex: 1; min-width: 220px; }
.filter-search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 14px; }
.filter-input {
  width: 100%; padding: 9px 12px 9px 36px;
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); background: #F8FAFC; outline: none; transition: border-color .2s;
}
.filter-input:focus { border-color: var(--color-primary); background: white; }
.filter-select {
  padding: 9px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); background: #F8FAFC; outline: none; cursor: pointer;
}
.view-toggle { display: flex; border: 1.5px solid var(--color-border); border-radius: var(--radius-lg); overflow: hidden; }
.view-toggle button {
  padding: 8px 16px; font-size: var(--text-sm); font-weight: 600; background: white;
  border: none; cursor: pointer; color: var(--color-text-secondary); transition: all .15s;
}
.view-toggle button.active { background: var(--color-primary); color: white; }

/* ── KPIs ────────────────────────────────────────────────────────────────────── */
.kpi-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); }

.kpi-card {
  display: flex; align-items: center; gap: var(--space-4);
  padding: var(--space-5); border-radius: var(--radius-xl);
  border: 1.5px solid transparent; transition: transform .15s, box-shadow .15s;
}
.kpi-card:hover { transform: translateY(-2px); box-shadow: 0 6px 24px rgba(0,0,0,.08); }
.kpi-card--blue  { background: #EFF6FF; border-color: #BFDBFE; }
.kpi-card--amber { background: #FFFBEB; border-color: #FDE68A; }
.kpi-card--red   { background: #FEF2F2; border-color: #FECACA; }
.kpi-card--green { background: #F0FDF4; border-color: #BBF7D0; }

.kpi-icon { font-size: 2rem; flex-shrink: 0; }
.kpi-body { display: flex; flex-direction: column; gap: 2px; }
.kpi-value { font-size: 1.5rem; font-weight: 800; color: var(--color-text); line-height: 1; }
.kpi-label { font-size: var(--text-xs); color: var(--color-text-secondary); font-weight: 500; }
.kpi-badge {
  display: inline-block; margin-top: 4px;
  font-size: 0.65rem; font-weight: 700; text-transform: uppercase;
  padding: 2px 8px; border-radius: var(--radius-full);
  background: #D97706; color: white; letter-spacing: .06em;
}

/* ── Skeleton loader ─────────────────────────────────────────────────────────── */
.pipeline-loading { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--space-4); }
.skeleton-card {
  height: 160px; border-radius: var(--radius-xl);
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}
@keyframes shimmer { to { background-position: -200% 0; } }

/* ══════════════════════════════════════════════════════════════════════════════
   KANBAN
══════════════════════════════════════════════════════════════════════════════ */
.kanban-board { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-4); align-items: start; }

.kanban-col { background: #F8FAFC; border-radius: var(--radius-xl); border: 1px solid var(--color-border); overflow: hidden; }

.kanban-col-header {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-4) var(--space-4) var(--space-3);
  border-bottom: 1px solid var(--color-border);
  font-size: var(--text-sm); font-weight: 700; color: var(--color-text);
}
.kanban-col-header--blue  { background: #EFF6FF; border-bottom-color: #BFDBFE; }
.kanban-col-header--amber { background: #FFFBEB; border-bottom-color: #FDE68A; }
.kanban-col-header--red   { background: #FEF2F2; border-bottom-color: #FECACA; }
.kanban-col-header--green { background: #F0FDF4; border-bottom-color: #BBF7D0; }

.col-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.col-dot--blue  { background: #3B82F6; }
.col-dot--amber { background: #D97706; }
.col-dot--red   { background: #DC2626; }
.col-dot--green { background: #16A34A; }

.col-title { flex: 1; }
.col-count {
  min-width: 24px; height: 24px; border-radius: var(--radius-full);
  background: #E2E8F0; color: var(--color-text-secondary);
  font-size: var(--text-xs); font-weight: 700;
  display: flex; align-items: center; justify-content: center;
}
.col-count--amber { background: #FDE68A; color: #92400E; }
.col-count--red   { background: #FECACA; color: #991B1B; }
.col-count--green { background: #BBF7D0; color: #166534; }

.kanban-cards { padding: var(--space-3); display: flex; flex-direction: column; gap: var(--space-3); min-height: 120px; }
.col-empty { text-align: center; color: var(--color-text-secondary); font-size: var(--text-sm); padding: var(--space-6) 0; }

/* ── Installment Card ────────────────────────────────────────────────────────── */
:deep(.icard) {
  background: white; border-radius: var(--radius-lg);
  border: 1.5px solid var(--color-border); padding: var(--space-4);
  display: flex; flex-direction: column; gap: var(--space-3);
  transition: box-shadow .15s, transform .15s;
}
:deep(.icard:hover) { box-shadow: 0 4px 16px rgba(0,0,0,.08); transform: translateY(-1px); }
:deep(.icard--amber) { border-left: 4px solid #D97706; }
:deep(.icard--red)   { border-left: 4px solid #DC2626; }
:deep(.icard--green) { border-left: 4px solid #16A34A; opacity: .85; }
:deep(.icard--blue)  { border-left: 4px solid #3B82F6; }

:deep(.icard-top)    { display: flex; align-items: flex-start; gap: var(--space-3); }
:deep(.icard-avatar) {
  width: 38px; height: 38px; border-radius: var(--radius-full);
  flex-shrink: 0; display: flex; align-items: center; justify-content: center;
  font-size: var(--text-sm); font-weight: 800; color: white; letter-spacing: .04em;
}
:deep(.icard-info)     { flex: 1; min-width: 0; }
:deep(.icard-name)     { font-size: var(--text-sm); font-weight: 700; color: var(--color-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
:deep(.icard-contract) { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: 2px; }
:deep(.icard-product)  { display: inline-block; font-size: 0.65rem; font-weight: 700; padding: 2px 8px; border-radius: var(--radius-full); margin-top: 4px; }

:deep(.icard-badge-wrap) { flex-shrink: 0; }
:deep(.badge) { font-size: var(--text-xs); font-weight: 700; padding: 3px 8px; border-radius: var(--radius-full); white-space: nowrap; }
:deep(.badge--blue)  { background: #DBEAFE; color: #1D4ED8; }
:deep(.badge--amber) { background: #FEF3C7; color: #92400E; }
:deep(.badge--red)   { background: #FEE2E2; color: #991B1B; }
:deep(.badge--green) { background: #DCFCE7; color: #166534; }

:deep(.icard-amount) { font-size: 1.1rem; font-weight: 800; color: var(--color-text); }
:deep(.icard-meta)   { display: flex; gap: var(--space-3); font-size: var(--text-xs); color: var(--color-text-secondary); }

:deep(.icard-actions) { display: flex; gap: var(--space-2); }
:deep(.icard-btn) {
  flex: 1; padding: 6px; font-size: var(--text-xs); font-weight: 700;
  border-radius: var(--radius-md); border: 1.5px solid; cursor: pointer;
  transition: all .15s;
}
:deep(.icard-btn--pay)    { background: #F0FDF4; border-color: #BBF7D0; color: #16A34A; }
:deep(.icard-btn--pay:hover) { background: #16A34A; color: white; }
:deep(.icard-btn--remind) { background: #FFFBEB; border-color: #FDE68A; color: #92400E; }
:deep(.icard-btn--remind:hover) { background: #D97706; color: white; }
:deep(.icard-btn:disabled) { opacity: .5; cursor: not-allowed; }

/* ══════════════════════════════════════════════════════════════════════════════
   LISTE + TIMELINE
══════════════════════════════════════════════════════════════════════════════ */
.list-view { display: flex; flex-direction: column; gap: var(--space-4); }
.list-empty { text-align: center; color: var(--color-text-secondary); padding: var(--space-12); }

.sub-row {
  background: white; border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); overflow: hidden;
  transition: box-shadow .15s;
}
.sub-row:hover { box-shadow: 0 4px 16px rgba(0,0,0,.06); }

.sub-row-header {
  display: flex; align-items: center; gap: var(--space-4);
  padding: var(--space-5) var(--space-6);
  border-bottom: 1px solid var(--color-border);
}
.sub-row-avatar {
  width: 44px; height: 44px; border-radius: var(--radius-full); flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: var(--text-sm); font-weight: 800; color: white;
}
.sub-row-info  { flex: 1; min-width: 0; }
.sub-row-name  { font-size: var(--text-base); font-weight: 700; color: var(--color-text); }
.sub-row-meta  { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: 4px; }
.sub-tag {
  font-size: var(--text-xs); font-weight: 600; padding: 2px 8px;
  border-radius: var(--radius-full); background: #F1F5F9; color: var(--color-text-secondary);
}
.sub-row-right  { text-align: right; flex-shrink: 0; }
.sub-row-amount { font-size: 1.1rem; font-weight: 800; color: var(--color-text); }
.sub-row-count  { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: 2px; }
.sub-row-progress-bar {
  width: 120px; height: 6px; background: #E2E8F0; border-radius: 3px;
  margin-top: 6px; overflow: hidden;
}
.sub-row-progress-fill { height: 100%; border-radius: 3px; transition: width .4s; }

/* Timeline */
.timeline {
  display: flex; flex-wrap: nowrap; overflow-x: auto;
  padding: var(--space-5) var(--space-6); gap: 0;
  scrollbar-width: thin; scrollbar-color: #E2E8F0 transparent;
}
.timeline-step {
  display: flex; flex-direction: column; align-items: center;
  min-width: 120px; position: relative;
}
.timeline-step::before {
  content: ''; position: absolute; top: 9px; left: 50%; right: -50%;
  height: 2px; background: #E2E8F0; z-index: 0;
}
.timeline-step:last-child::before { display: none; }

.timeline-step--green .timeline-dot  { background: #16A34A; border-color: #16A34A; }
.timeline-step--amber .timeline-dot  { background: #D97706; border-color: #D97706; }
.timeline-step--red   .timeline-dot  { background: #DC2626; border-color: #DC2626; }
.timeline-step--blue  .timeline-dot  { background: white;   border-color: #3B82F6; }
.timeline-step--green::before { background: #BBF7D0; }

.timeline-dot {
  width: 20px; height: 20px; border-radius: 50%;
  border: 3px solid var(--color-border); background: white;
  z-index: 1; flex-shrink: 0; transition: transform .2s;
}
.timeline-step:hover .timeline-dot { transform: scale(1.3); }

.timeline-content {
  display: flex; flex-direction: column; align-items: center;
  gap: 3px; text-align: center; padding: var(--space-2) var(--space-2) 0;
}
.timeline-date   { font-size: var(--text-xs); font-weight: 700; color: var(--color-text-secondary); }
.timeline-amount { font-size: var(--text-sm); font-weight: 800; color: var(--color-text); }
.timeline-status { font-size: 0.65rem; font-weight: 600; color: var(--color-text-secondary); }
.timeline-actions { display: flex; flex-direction: column; gap: 4px; margin-top: 4px; }
.tl-btn {
  padding: 3px 8px; font-size: 0.65rem; font-weight: 700;
  border-radius: var(--radius-sm); border: 1.5px solid; cursor: pointer;
  transition: all .15s; white-space: nowrap;
}
.tl-btn--pay    { background: #F0FDF4; border-color: #BBF7D0; color: #16A34A; }
.tl-btn--pay:hover { background: #16A34A; color: white; border-color: #16A34A; }
.tl-btn--remind { background: #FFFBEB; border-color: #FDE68A; color: #92400E; }
.tl-btn--remind:hover { background: #D97706; color: white; border-color: #D97706; }
.tl-btn:disabled { opacity: .4; cursor: not-allowed; }

/* ── Toast ───────────────────────────────────────────────────────────────────── */
.toast {
  position: fixed; bottom: 32px; right: 32px; z-index: 9999;
  padding: 14px 22px; border-radius: var(--radius-xl);
  font-size: var(--text-sm); font-weight: 600; color: white;
  box-shadow: 0 8px 32px rgba(0,0,0,.18);
}
.toast--success { background: #16A34A; }
.toast--error   { background: #DC2626; }
.toast-enter-active, .toast-leave-active { transition: all .3s cubic-bezier(.16,1,.3,1); }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(16px); }

/* ── Responsive ──────────────────────────────────────────────────────────────── */
@media (max-width: 1200px) {
  .kanban-board { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 768px) {
  .pipeline-page { padding: var(--space-4); }
  .kpi-row       { grid-template-columns: repeat(2, 1fr); }
  .kanban-board  { grid-template-columns: 1fr; }
  .sub-row-progress-bar { width: 80px; }
}
@media (max-width: 480px) {
  .kpi-row { grid-template-columns: 1fr; }
}
</style>
