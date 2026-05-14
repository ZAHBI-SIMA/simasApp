<template>
  <div class="admin-dashboard">
    <!-- Top row -->
    <div class="grid top-grid">
      <!-- Date filter -->
      <article class="panel date-panel">
        <h3 class="panel-title">Période</h3>
        <div class="date-inputs">
          <div class="date-field">
            <label class="date-label" for="date-from">De</label>
            <input
              id="date-from"
              type="date"
              v-model="dateFrom"
              class="date-input"
              :max="dateTo || undefined"
            />
          </div>
          <span class="date-sep" aria-hidden="true">—</span>
          <div class="date-field">
            <label class="date-label" for="date-to">À</label>
            <input
              id="date-to"
              type="date"
              v-model="dateTo"
              class="date-input"
              :min="dateFrom || undefined"
            />
          </div>
        </div>
      </article>

      <!-- Chiffre d'affaires = Primes nettes + Accessoires (hors taxes) -->
      <article class="panel income-panel">
        <div class="income-top">
          <div class="income-icon" aria-hidden="true">💰</div>
          <div class="income-head">
            <strong class="income-value">{{ fmtCurrency(totalRevenue) }}</strong>
            <span class="income-label">Chiffre d'affaires</span>
          </div>
        </div>
        <div class="income-formula" aria-hidden="true">
          Primes nettes + Accessoires (hors taxes)
        </div>
        <div class="income-split">
          <div class="split-item">
            <span class="split-dot" style="background:#0EA5E9"></span>
            <span class="split-label">Primes nettes</span>
            <span class="split-value">{{ fmtCurrency(stats.netPremiums) }}</span>
          </div>
          <div class="split-item">
            <span class="split-dot" style="background:#F59E0B"></span>
            <span class="split-label">Accessoires</span>
            <span class="split-value">{{ fmtCurrency(stats.accessories) }}</span>
          </div>
          <div class="split-item">
            <span class="split-dot" style="background:#7C3AED"></span>
            <span class="split-label">Taxes (non CA)</span>
            <span class="split-value">{{ fmtCurrency(stats.taxes) }}</span>
          </div>
        </div>
      </article>

      <!-- Two small stacked KPIs -->
      <div class="stacked">
        <article class="panel kpi-panel accent-blue">
          <strong class="kpi-value">{{ fmtNumber(stats.clients) }}</strong>
          <span class="kpi-label">Clients</span>
        </article>
        <article class="panel kpi-panel accent-green">
          <strong class="kpi-value">{{ fmtNumber(stats.contracts) }}</strong>
          <span class="kpi-label">Contrats actifs</span>
        </article>
      </div>

      <!-- Big chart: Revenue / Cost overview -->
      <article class="panel chart-panel revenue-panel">
        <header class="chart-head">
          <h3 class="panel-title">Évolution primes &amp; sinistres</h3>
          <div class="legend">
            <span class="dot dot-primary"></span> Primes
            <span class="dot dot-teal"></span> Taxes
            <span class="dot dot-purple"></span> Sinistres
          </div>
        </header>
        <svg class="chart" viewBox="0 0 600 260" role="img" aria-label="Graphique des primes et sinistres par mois">
          <g class="grid-lines">
            <line v-for="y in 5" :key="y" :x1="40" :x2="590" :y1="40 + (y - 1) * 40" :y2="40 + (y - 1) * 40" />
          </g>
          <g class="axis">
            <text v-for="(g, i) in gridLabels" :key="i" x="34" :y="44 + i * 40" text-anchor="end">{{ g }}</text>
          </g>
          <g>
            <template v-for="(m, i) in monthly" :key="m.label">
              <rect
                :x="50 + i * 45"
                :y="barY(m.claims)"
                :width="28"
                :height="barH(m.claims)"
                class="bar bar-purple"
              />
              <rect
                :x="50 + i * 45"
                :y="barY(m.claims + m.taxes)"
                :width="28"
                :height="barH(m.taxes)"
                class="bar bar-teal"
              />
              <rect
                :x="50 + i * 45"
                :y="barY(m.claims + m.taxes + m.premiums)"
                :width="28"
                :height="barH(m.premiums)"
                class="bar bar-primary"
              />
              <text :x="64 + i * 45" :y="250" text-anchor="middle" class="axis-label">{{ m.label }}</text>
            </template>
          </g>
        </svg>
      </article>
    </div>

    <!-- Middle row -->
    <div class="grid middle-grid">
      <!-- Product filter -->
      <article class="panel filter-panel">
        <header class="filter-head">
          <h3 class="panel-title">Produits ({{ productList.length }})</h3>
          <span class="info-dot" aria-hidden="true">i</span>
        </header>
        <label v-if="productList.length > 0" class="filter-item filter-item--all">
          <input type="checkbox" v-model="filters.all" @change="toggleAll" />
          <span>Tous</span>
        </label>
        <div class="filter-list" v-if="productList.length > 0">
          <label
            v-for="product in productList"
            :key="product.id"
            class="filter-item"
          >
            <input type="checkbox" v-model="filters.products[product.id]" @change="onProductToggle" />
            <span class="product-dot" :style="{ background: product.accentColor }" aria-hidden="true"></span>
            <span class="product-name">{{ product.name }}</span>
          </label>
        </div>
        <p v-if="productList.length === 0" class="filter-empty">Aucun produit actif</p>
      </article>

      <article class="panel mini-kpi accent-green">
        <strong class="mini-value">{{ fmtCurrency(stats.claimsPaid) }}</strong>
        <span class="mini-label">Sinistres payés</span>
      </article>
      <article class="panel mini-kpi accent-orange">
        <strong class="mini-value">{{ fmtCurrency(stats.premiumTtc) }}</strong>
        <span class="mini-label">Prime TTC</span>
        <span class="mini-sub">Primes nettes + Acc. + Taxes</span>
      </article>
      <article class="panel mini-kpi accent-purple">
        <strong class="mini-value">{{ fmtPercent(stats.churnRate) }}</strong>
        <span class="mini-label">Taux de résiliation</span>
      </article>
    </div>

    <!-- Bottom row: 3 charts -->
    <div class="grid bottom-grid">
      <!-- Donut: Feedback -->
      <article class="panel chart-panel">
        <h3 class="panel-title center">Satisfaction clients</h3>
        <div class="donut-wrap">
          <svg viewBox="0 0 200 200" class="donut" role="img" aria-label="Répartition de la satisfaction client">
            <circle cx="100" cy="100" r="70" class="donut-bg" />
            <g transform="rotate(-90 100 100)">
              <circle
                v-for="(s, i) in donutSegments"
                :key="s.label"
                cx="100"
                cy="100"
                r="70"
                class="donut-seg"
                :stroke="s.color"
                :stroke-dasharray="`${s.dash} ${donutCircum}`"
                :stroke-dashoffset="-s.offset"
              />
            </g>
            <text x="100" y="95" text-anchor="middle" class="donut-center-value">{{ fmtPercent(feedbackScore) }}</text>
            <text x="100" y="115" text-anchor="middle" class="donut-center-label">satisfaits</text>
          </svg>
          <ul class="donut-legend">
            <li v-for="s in donutSegments" :key="s.label">
              <span class="swatch" :style="{ background: s.color }"></span>
              <span class="swatch-label">{{ s.label }}</span>
              <span class="swatch-value">{{ s.pct }}%</span>
            </li>
          </ul>
        </div>
      </article>

      <!-- Stacked bars: Management cost -->
      <article class="panel chart-panel">
        <header class="chart-head">
          <h3 class="panel-title center">Coûts de gestion mensuels</h3>
          <div class="legend small">
            <span class="dot dot-primary"></span> Opérations
            <span class="dot dot-teal"></span> Support
            <span class="dot dot-purple"></span> Marketing
          </div>
        </header>
        <svg class="chart" viewBox="0 0 600 260" role="img" aria-label="Coûts de gestion par mois">
          <g class="grid-lines">
            <line v-for="y in 5" :key="y" :x1="40" :x2="590" :y1="40 + (y - 1) * 40" :y2="40 + (y - 1) * 40" />
          </g>
          <g class="axis">
            <text v-for="(g, i) in costGridLabels" :key="i" x="34" :y="44 + i * 40" text-anchor="end">{{ g }}</text>
          </g>
          <g>
            <template v-for="(m, i) in costMonthly" :key="m.label">
              <rect :x="50 + i * 45" :y="costBarY(m.ops)" :width="28" :height="costBarH(m.ops)" class="bar bar-primary" />
              <rect
                :x="50 + i * 45"
                :y="costBarY(m.ops + m.support)"
                :width="28"
                :height="costBarH(m.support)"
                class="bar bar-teal"
              />
              <rect
                :x="50 + i * 45"
                :y="costBarY(m.ops + m.support + m.marketing)"
                :width="28"
                :height="costBarH(m.marketing)"
                class="bar bar-purple"
              />
              <text :x="64 + i * 45" :y="250" text-anchor="middle" class="axis-label">{{ m.label }}</text>
            </template>
          </g>
        </svg>
      </article>

      <!-- Area chart: Active / Expired contracts -->
      <article class="panel chart-panel">
        <header class="chart-head">
          <h3 class="panel-title center">Contrats actifs &amp; expirés</h3>
          <div class="legend small">
            <span class="dot dot-primary"></span> Actifs
            <span class="dot dot-purple"></span> Expirés
          </div>
        </header>
        <svg class="chart" viewBox="0 0 600 260" role="img" aria-label="Évolution des contrats actifs et expirés">
          <g class="grid-lines">
            <line v-for="y in 5" :key="y" :x1="40" :x2="590" :y1="40 + (y - 1) * 40" :y2="40 + (y - 1) * 40" />
          </g>
          <defs>
            <linearGradient id="areaPrimary" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.35" />
              <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="areaPurple" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color="#A78BFA" stop-opacity="0.35" />
              <stop offset="100%" stop-color="#A78BFA" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path :d="activePath" fill="url(#areaPrimary)" stroke="var(--color-primary)" stroke-width="2" />
          <path :d="expiredPath" fill="url(#areaPurple)" stroke="#A78BFA" stroke-width="2" />
          <g>
            <circle v-for="(p, i) in quarterly" :key="`a${i}`" :cx="quarterX(i)" :cy="activeY(p.active)" r="4" fill="var(--color-primary)" />
            <text v-for="(p, i) in quarterly" :key="`av${i}`" :x="quarterX(i)" :y="activeY(p.active) - 10" text-anchor="middle" class="point-label">{{ p.active }}</text>
            <circle v-for="(p, i) in quarterly" :key="`e${i}`" :cx="quarterX(i)" :cy="expiredY(p.expired)" r="4" fill="#A78BFA" />
            <text v-for="(p, i) in quarterly" :key="`ev${i}`" :x="quarterX(i)" :y="expiredY(p.expired) + 18" text-anchor="middle" class="point-label">{{ p.expired }}</text>
          </g>
          <g>
            <text v-for="(p, i) in quarterly" :key="p.label" :x="quarterX(i)" :y="250" text-anchor="middle" class="axis-label">{{ p.label }}</text>
          </g>
        </svg>
      </article>
    </div>

    <!-- Loading / Error -->
    <section class="loading-state" v-if="loading" aria-busy="true">
      <div class="loading-card"><div class="loader" /><p>Chargement…</p></div>
    </section>
    <section class="error-state" v-if="error" role="alert">
      <div class="error-message"><span class="error-icon">⚠</span><p>{{ error }}</p></div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, nextTick } from 'vue';
import { adminService, type ProductSummary } from '@/services/admin.service';

const loading = ref(true);
const error = ref('');

// ── Filtre période (YYYY-MM-DD)
const currentYear = new Date().getFullYear();
const dateFrom = ref(`${currentYear}-01-01`);
const dateTo   = ref(`${currentYear}-12-31`);

const stats = reactive({
  netPremiums: 0,
  accessories: 0,
  taxes: 0,
  premiumTtc: 0,  // total collecté (prime nette + accessoires + taxes)
  contracts: 0,
  claims: 0,
  clients: 0,
  products: 0,
  claimsPaid: 0,
  churnRate: 0,
});

// ── Filtre produit
const productList = ref<ProductSummary[]>([]);
const filters = reactive({
  all: true,
  products: {} as Record<string, boolean>,
});

// Flag pour éviter de recharger pendant l'initialisation des produits
const productFilterReady = ref(false);

// IDs des produits cochés (undefined = tous → pas de filtre)
const selectedProductIds = computed(() => {
  const checked = Object.entries(filters.products)
    .filter(([, v]) => v)
    .map(([k]) => k);
  // Si tous cochés ou aucun produit : pas de filtre
  if (checked.length === 0 || checked.length === productList.value.length) return undefined;
  return checked.join(',');
});

const toggleAll = () => {
  Object.keys(filters.products).forEach((k) => (filters.products[k] = filters.all));
  if (productFilterReady.value) loadAll();
};
const syncAllFlag = () => {
  const values = Object.values(filters.products);
  filters.all = values.length > 0 && values.every(Boolean);
};
const onProductToggle = () => {
  syncAllFlag();
  if (productFilterReady.value) loadAll();
};

// CA = primes nettes + accessoires (hors taxes reversées à l'État)
const totalRevenue = computed(() => stats.netPremiums + stats.accessories);

// ── Formatters
const currency = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 });
const fmtCurrency = (v: number) => currency.format(v);
const fmtNumber = (v: number) => new Intl.NumberFormat('fr-FR').format(v);
const fmtPercent = (v: number) => `${(v * 100).toFixed(1).replace('.', ',')} %`;

// Format compact axe Y (1.2M, 450K)
const fmtAxis = (v: number) => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}M`;
  if (v >= 1_000)     return `${Math.round(v / 1_000)}K`;
  return String(Math.round(v));
};
const buildGridLabels = (max: number) => {
  if (max <= 0) return ['0', '0', '0', '0', '0', '0'];
  // 6 labels du haut vers le bas (max → 0)
  return Array.from({ length: 6 }, (_, i) => fmtAxis(max * (1 - i / 5)));
};

// ── Évolution primes/sinistres (chargée depuis le backend)
const monthly = ref<{ label: string; premiums: number; taxes: number; claims: number }[]>([]);
const maxMonthly = computed(() =>
  Math.max(1, ...monthly.value.map((m) => m.premiums + m.taxes + m.claims)),
);
const barY = (v: number) => 40 + (1 - v / maxMonthly.value) * 200;
const barH = (v: number) => (v / maxMonthly.value) * 200;
const gridLabels = computed(() => buildGridLabels(maxMonthly.value));

// ── Donut Satisfaction (mocké — pas de table feedback en BD)
const feedback = [
  { label: 'Excellent', pct: 42, color: '#2563EB' },
  { label: 'Bon', pct: 33, color: '#38BDF8' },
  { label: 'Moyen', pct: 17, color: '#A78BFA' },
  { label: 'Faible', pct: 8, color: '#CBD5E1' },
];
const donutCircum = 2 * Math.PI * 70;
const donutSegments = computed(() => {
  let offset = 0;
  return feedback.map((s) => {
    const dash = (s.pct / 100) * donutCircum;
    const seg = { ...s, dash, offset };
    offset += dash;
    return seg;
  });
});
const feedbackScore = computed(() => (feedback[0].pct + feedback[1].pct) / 100);

// ── Coûts de gestion : pas de table en BD → on dérive un proxy à partir des primes mensuelles
const costMonthly = computed(() =>
  monthly.value.map((m) => ({
    label: m.label,
    ops:       Math.round(m.premiums * 0.04), // 4% des primes (estimation)
    support:   Math.round(m.premiums * 0.025),
    marketing: Math.round(m.premiums * 0.02),
  })),
);
const maxCost = computed(() =>
  Math.max(1, ...costMonthly.value.map((m) => m.ops + m.support + m.marketing)),
);
const costBarY = (v: number) => 40 + (1 - v / maxCost.value) * 200;
const costBarH = (v: number) => (v / maxCost.value) * 200;
const costGridLabels = computed(() => buildGridLabels(maxCost.value));

// ── Area chart (contrats actifs/expirés trimestriels)
const quarterly = ref<{ label: string; active: number; expired: number }[]>([]);
const maxQ = computed(() =>
  Math.max(10, ...quarterly.value.flatMap((q) => [q.active, q.expired])),
);
const quarterX = (i: number) => {
  const n = Math.max(quarterly.value.length, 1);
  if (n === 1) return 300;
  return 80 + i * (440 / (n - 1));
};
const activeY = (v: number) => 40 + (1 - v / maxQ.value) * 180;
const expiredY = (v: number) => 40 + (1 - v / maxQ.value) * 180;
const toPath = (pts: [number, number][]) => {
  if (pts.length === 0) return '';
  const base = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const first = pts[0];
  const last = pts[pts.length - 1];
  return `${base} L ${last[0]} 220 L ${first[0]} 220 Z`;
};
const activePath = computed(() =>
  toPath(quarterly.value.map((p, i) => [quarterX(i), activeY(p.active)])),
);
const expiredPath = computed(() =>
  toPath(quarterly.value.map((p, i) => [quarterX(i), expiredY(p.expired)])),
);

// ── Data loading
const loadAll = async () => {
  loading.value = true;
  error.value = '';
  try {
    const params = {
      dateFrom:   dateFrom.value || undefined,
      dateTo:     dateTo.value   || undefined,
      productIds: selectedProductIds.value,
    };
    const [statsRes, dashRes] = await Promise.all([
      adminService.getStats(params),
      adminService.getDashboard(params),
    ]);

    if (statsRes?.data) {
      stats.netPremiums = statsRes.data.netPremiums ?? 0;
      stats.accessories = statsRes.data.accessories ?? 0;
      stats.taxes       = statsRes.data.taxes       ?? 0;
      stats.premiumTtc  = statsRes.data.premiumTtc  ?? 0;
      stats.contracts   = statsRes.data.contracts   ?? 0;
      stats.claims      = statsRes.data.claims      ?? 0;
      stats.clients     = statsRes.data.clients     ?? 0;
      stats.products    = statsRes.data.products    ?? 0;

      // Liste dynamique des produits actifs (uniquement au 1er chargement)
      if (productList.value.length === 0) {
        productFilterReady.value = false;
        productList.value = statsRes.data.productList ?? [];
        const next: Record<string, boolean> = {};
        productList.value.forEach((p) => (next[p.id] = true));
        filters.products = next;
        filters.all = productList.value.length > 0;
        await nextTick();
        productFilterReady.value = true;
      }
    }

    if (dashRes?.data) {
      monthly.value    = dashRes.data.monthly   ?? [];
      quarterly.value  = dashRes.data.quarterly ?? [];
      stats.claimsPaid = dashRes.data.claimsPaid ?? 0;
      stats.churnRate  = dashRes.data.churnRate  ?? 0;
    }
  } catch (err: any) {
    error.value = err.message || 'Impossible de charger les statistiques';
  } finally {
    loading.value = false;
  }
};

// ── Filtre période : debounce 400 ms pour éviter les appels multiples
let dateDebounceTimer: ReturnType<typeof setTimeout> | null = null;
watch([dateFrom, dateTo], ([from, to]) => {
  if (!from || !to) return;
  if (dateDebounceTimer) clearTimeout(dateDebounceTimer);
  dateDebounceTimer = setTimeout(() => loadAll(), 400);
});

onMounted(loadAll);
</script>

<style scoped>
.admin-dashboard {
  display: grid;
  gap: var(--space-4);
  animation: fadeIn var(--transition-normal) ease;
}

.grid {
  display: grid;
  gap: var(--space-4);
}

.top-grid {
  grid-template-columns: 200px 1.4fr 1fr 1.8fr;
}

.middle-grid {
  grid-template-columns: 200px 1fr 1fr 1fr;
}

.bottom-grid {
  grid-template-columns: repeat(3, 1fr);
}

.panel {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-xs, 0 1px 2px rgba(0, 0, 0, 0.04));
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-width: 0;
}

.panel-title {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}
.panel-title.center { text-align: center; }

/* ── Date panel */
.date-panel { align-items: stretch; justify-content: center; }
.date-inputs {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 100%;
}
.date-sep {
  text-align: center;
  color: var(--color-text-secondary);
  font-size: var(--text-xs);
  line-height: 1;
}
.date-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.date-label {
  font-size: 10px;
  font-weight: var(--font-semibold);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.date-input {
  width: 100%;
  padding: var(--space-2) var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-size: var(--text-xs);
  font-weight: var(--font-semibold);
  font-family: inherit;
  cursor: pointer;
  outline: none;
  transition: border-color var(--transition-fast, 150ms);
  box-sizing: border-box;
}
.date-input:hover,
.date-input:focus {
  border-color: var(--color-primary);
}
.date-input::-webkit-calendar-picker-indicator {
  opacity: 0.5;
  cursor: pointer;
  filter: invert(30%) sepia(100%) saturate(400%) hue-rotate(190deg);
}

/* ── Income panel */
.income-top { display: flex; align-items: center; gap: var(--space-3); }
.income-icon {
  width: 46px; height: 46px; border-radius: var(--radius-md);
  background: var(--color-primary-light);
  display: inline-flex; align-items: center; justify-content: center;
  font-size: 1.35rem;
}
.income-head { display: flex; flex-direction: column; }
.income-value {
  font-size: 1.4rem; font-weight: var(--font-bold);
  color: var(--color-primary); line-height: 1.1;
}
.income-label { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: 2px; }
.income-formula {
  font-size: 10px;
  color: var(--color-text-secondary);
  text-align: center;
  padding: 4px var(--space-2);
  background: var(--color-primary-light);
  border-radius: var(--radius-sm, 4px);
  letter-spacing: 0.02em;
}
.income-split {
  display: grid; gap: 6px;
  padding-top: var(--space-2);
  border-top: 1px dashed var(--color-border);
}
.split-item {
  display: grid;
  grid-template-columns: 10px 1fr auto;
  align-items: center;
  gap: 8px;
}
.split-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.split-label { font-size: var(--text-xs); color: var(--color-text-secondary); }
.split-value { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text); }

/* ── Stacked KPI */
.stacked { display: grid; gap: var(--space-4); grid-template-rows: 1fr 1fr; }
.kpi-panel { align-items: center; justify-content: center; text-align: center; }
.kpi-value { font-size: 1.35rem; font-weight: var(--font-bold); line-height: 1.1; }
.kpi-label { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: 4px; }

/* ── Chart panels */
.chart-panel { gap: var(--space-3); }
.chart-head {
  display: flex; justify-content: space-between; align-items: center;
  gap: var(--space-3); flex-wrap: wrap;
}
.revenue-panel { grid-row: span 2; }
.chart { width: 100%; height: auto; display: block; }
.chart .grid-lines line { stroke: var(--color-border); stroke-dasharray: 3 3; }
.chart .axis text, .axis-label { font-size: 10px; fill: var(--color-text-secondary); }
.point-label { font-size: 11px; fill: var(--color-text); font-weight: 600; }
.bar { rx: 2; }
.bar-primary { fill: var(--color-primary); }
.bar-teal { fill: #5EEAD4; }
.bar-purple { fill: #A78BFA; }

.legend {
  display: flex; align-items: center; gap: var(--space-3); flex-wrap: wrap;
  font-size: var(--text-xs); color: var(--color-text-secondary);
}
.legend.small { font-size: 11px; }
.dot { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 4px; vertical-align: middle; }
.dot-primary { background: var(--color-primary); }
.dot-teal { background: #5EEAD4; }
.dot-purple { background: #A78BFA; }

/* ── Filter panel */
.filter-panel {
  /* hauteur alignée sur les autres mini-KPI de la ligne du milieu */
  max-height: 100%;
  overflow: hidden;
}
.filter-head { display: flex; align-items: center; justify-content: space-between; }
.filter-item--all {
  padding-bottom: var(--space-2);
  border-bottom: 1px dashed var(--color-border);
}
.filter-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-height: 110px;
  overflow-y: auto;
  padding-right: 4px;
  /* Scrollbar discrète */
  scrollbar-width: thin;
  scrollbar-color: var(--color-border) transparent;
}
.filter-list::-webkit-scrollbar { width: 6px; }
.filter-list::-webkit-scrollbar-track { background: transparent; }
.filter-list::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;
}
.filter-list::-webkit-scrollbar-thumb:hover { background: var(--color-text-secondary); }
.info-dot {
  width: 16px; height: 16px; border-radius: 50%;
  background: var(--color-primary-light); color: var(--color-primary);
  font-size: 10px; font-weight: bold; display: inline-flex;
  align-items: center; justify-content: center;
}
.filter-item {
  display: flex; align-items: center; gap: var(--space-2);
  font-size: var(--text-sm); cursor: pointer;
}
.filter-item input { accent-color: var(--color-primary); width: 16px; height: 16px; }
.product-dot {
  width: 10px; height: 10px; border-radius: 50%; display: inline-block;
  border: 1px solid rgba(0, 0, 0, 0.08);
}
.product-name {
  font-weight: var(--font-medium);
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.filter-empty {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  font-style: italic;
}

/* ── Mini KPI */
.mini-kpi { align-items: center; justify-content: center; text-align: center; }
.mini-value { font-size: 1.15rem; font-weight: var(--font-bold); line-height: 1.1; }
.mini-label { font-size: var(--text-xs); color: var(--color-text-secondary); margin-top: 4px; }
.mini-sub   { font-size: 9px; color: var(--color-text-secondary); margin-top: 2px; opacity: 0.75; }

/* ── Accent colors */
.accent-blue .kpi-value, .accent-blue .mini-value { color: var(--color-primary); }
.accent-green .kpi-value, .accent-green .mini-value { color: #059669; }
.accent-orange .mini-value { color: #F97316; }
.accent-purple .mini-value { color: #7C3AED; }

/* ── Donut */
.donut-wrap { display: flex; align-items: center; gap: var(--space-3); }
.donut { width: 55%; max-width: 180px; }
.donut-bg { fill: none; stroke: var(--gray-100, #F1F5F9); stroke-width: 24; }
.donut-seg { fill: none; stroke-width: 24; transition: stroke-dasharray var(--transition-normal); }
.donut-center-value { font-size: 18px; font-weight: 700; fill: var(--color-primary); }
.donut-center-label { font-size: 10px; fill: var(--color-text-secondary); }
.donut-legend { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; flex: 1; font-size: var(--text-xs); }
.donut-legend li { display: grid; grid-template-columns: 12px 1fr auto; gap: 8px; align-items: center; }
.swatch { width: 10px; height: 10px; border-radius: 2px; }
.swatch-label { color: var(--color-text-secondary); }
.swatch-value { font-weight: 600; color: var(--color-text); }

/* ── States */
.loading-state, .error-state { display: flex; justify-content: center; padding: var(--space-4); }
.loading-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg);
  padding: var(--space-6); display: inline-flex; align-items: center; gap: var(--space-4); }
.loading-card p { margin: 0; color: var(--color-text-secondary); font-size: var(--text-sm); }
.loader { width: 24px; height: 24px; border: 3px solid var(--gray-200); border-top-color: var(--color-primary);
  border-radius: 50%; animation: spin 1s linear infinite; }
.error-message { background: var(--color-error-bg); border: 1px solid var(--color-error); border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4); display: flex; align-items: center; gap: var(--space-2); }
.error-icon { font-size: 1.25rem; }
.error-message p { margin: 0; color: var(--color-error); font-size: var(--text-sm); font-weight: 500; }

@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

/* ── Responsive */
@media (max-width: 1200px) {
  .top-grid { grid-template-columns: 1fr 1fr; }
  .revenue-panel { grid-column: span 2; grid-row: auto; }
  .middle-grid { grid-template-columns: 200px 1fr 1fr; }
  .middle-grid .mini-kpi:last-child { grid-column: span 3; }
  .bottom-grid { grid-template-columns: 1fr 1fr; }
  .bottom-grid .chart-panel:last-child { grid-column: span 2; }
}
@media (max-width: 720px) {
  .top-grid, .middle-grid, .bottom-grid { grid-template-columns: 1fr; }
  .revenue-panel, .bottom-grid .chart-panel:last-child,
  .middle-grid .mini-kpi:last-child { grid-column: auto; }
  .stacked { grid-template-rows: auto; grid-template-columns: 1fr 1fr; }
}
</style>
