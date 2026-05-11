<template>
  <div class="db-page">

    <!-- ══ HEADER ═══════════════════════════════════════════════════════════════ -->
    <div class="db-header">
      <div class="db-header-left">
        <div class="db-title-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
          </svg>
          Tableau de bord Distributeur
          <span class="db-year">| {{ year }}</span>
        </div>
      </div>

      <div class="db-kpi-strip">
        <template v-if="stats">
          <div class="kpi-tile">
            <span class="kpi-lbl">Clients</span>
            <span class="kpi-val">{{ stats.clientsTotal }}</span>
          </div>
          <div class="kpi-sep"/>
          <div class="kpi-tile">
            <span class="kpi-lbl">Contrats<br>actifs</span>
            <span class="kpi-val">{{ stats.contratsTotal }}</span>
          </div>
          <div class="kpi-sep"/>
          <div class="kpi-tile">
            <span class="kpi-lbl">Contrats<br>ce mois</span>
            <span class="kpi-val">{{ stats.contratsMonth }}</span>
          </div>
          <div class="kpi-sep"/>
          <div class="kpi-tile kpi-tile--wide">
            <span class="kpi-lbl">Primes<br>totales</span>
            <span class="kpi-val">{{ shortAmount(charts?.totalPremium ?? 0) }}</span>
          </div>
          <div class="kpi-sep"/>
          <div class="kpi-tile kpi-tile--wide kpi-tile--green">
            <span class="kpi-lbl">Commissions<br>totales</span>
            <span class="kpi-val">{{ shortAmount(stats.commissionTotal) }}</span>
          </div>
          <div class="kpi-sep"/>
          <div class="kpi-tile kpi-tile--green">
            <span class="kpi-lbl">Commissions<br>ce mois</span>
            <span class="kpi-val">{{ shortAmount(stats.commissionMonth) }}</span>
          </div>
          <div class="kpi-sep"/>
          <div class="kpi-tile">
            <span class="kpi-lbl">Taux<br>commission</span>
            <span class="kpi-val">{{ stats.commissionRate ? stats.commissionRate + '%' : '—' }}</span>
          </div>
        </template>
        <template v-else>
          <div v-for="i in 7" :key="i" class="kpi-tile"><div class="kpi-skel"/></div>
        </template>
      </div>
    </div>

    <!-- ══ LOADING ════════════════════════════════════════════════════════════ -->
    <div v-if="loading" class="db-loading">
      <div class="spin-ring"/>
      <span>Chargement du tableau de bord…</span>
    </div>

    <!-- ══ BODY ══════════════════════════════════════════════════════════════════ -->
    <div v-else class="db-body">

      <!-- ── FILTRES ─────────────────────────────────────────────────────────── -->
      <aside class="db-filters">

        <!-- Couverture -->
        <div class="filt-block">
          <div class="filt-title-row">
            <span class="filt-title">Couverture</span>
            <div class="filt-icons">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="10" y2="18"/></svg>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            </div>
          </div>
          <div class="cov-btns">
            <button v-for="c in COVERAGES" :key="c.value"
              class="cov-btn" :class="{ 'cov-btn--on': !hidCov.has(c.value) }"
              @click="toggleCov(c.value)">{{ c.label }}</button>
          </div>
        </div>

        <!-- Formule -->
        <div class="filt-block">
          <div class="filt-title-row">
            <span class="filt-title">Formule</span>
            <div class="filt-icons">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="10" y2="18"/></svg>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            </div>
          </div>
          <div class="formula-list">
            <div v-for="f in allFormulas" :key="f"
              class="formula-item" :class="{ 'formula-item--on': !hidForm.has(f) }"
              @click="toggleForm(f)">{{ f }}</div>
          </div>
        </div>

      </aside>

      <!-- ── GRAPHIQUES ──────────────────────────────────────────────────────── -->
      <div class="db-charts">

        <!-- Ligne 1 -->
        <div class="charts-row">

          <!-- Contrats par formule -->
          <div class="chart-card">
            <h3 class="chart-title">Contrats par formule</h3>
            <div class="chart-body">
              <svg viewBox="0 0 500 190" class="chart-svg" preserveAspectRatio="xMidYMid meet">
                <template v-if="formulaBarData.length">
                  <line v-for="g in 4" :key="g"
                    x1="0" :y1="28 + (4-g)*(120/4)"
                    x2="500" :y2="28 + (4-g)*(120/4)"
                    stroke="#E8F0F8" stroke-width="1"/>
                  <g v-for="(item, i) in formulaBarData" :key="i">
                    <rect
                      :x="fBarX(i)" :y="fBarY(item.count)"
                      :width="fBarW" :height="fBarH(item.count)"
                      fill="#3B9DD6" rx="3">
                      <title>{{ item.name }} : {{ item.count }}</title>
                    </rect>
                    <text :x="fBarX(i) + fBarW/2" :y="fBarY(item.count) - 5"
                      text-anchor="middle" font-size="11" font-weight="700" fill="#1B3D6E">
                      {{ item.count }}
                    </text>
                    <text :x="fBarX(i) + fBarW/2" :y="165"
                      text-anchor="middle" font-size="9" fill="#5B7A96"
                      :transform="`rotate(-38,${fBarX(i)+fBarW/2},165)`">
                      {{ trunc(item.name, 9) }}
                    </text>
                  </g>
                  <line x1="0" y1="148" x2="500" y2="148" stroke="#C8D8E8" stroke-width="1.5"/>
                </template>
                <text v-else x="250" y="100" text-anchor="middle" fill="#B0C4D8" font-size="13">Aucun contrat</text>
              </svg>
            </div>
          </div>

          <!-- Souscriptions par mois -->
          <div class="chart-card">
            <h3 class="chart-title">Nouvelles souscriptions par mois</h3>
            <div class="chart-body">
              <svg viewBox="0 0 500 190" class="chart-svg" preserveAspectRatio="xMidYMid meet">
                <template v-if="monthBarData.length">
                  <line v-for="g in 4" :key="g"
                    x1="0" :y1="28 + (4-g)*(120/4)"
                    x2="500" :y2="28 + (4-g)*(120/4)"
                    stroke="#E8F0F8" stroke-width="1"/>
                  <g v-for="(item, i) in monthBarData" :key="i">
                    <rect
                      :x="mBarX(i)" :y="mBarY(item.count)"
                      :width="mBarW" :height="mBarH(item.count)"
                      fill="#3B9DD6" rx="3">
                      <title>{{ item.label }} : {{ item.count }}</title>
                    </rect>
                    <text v-if="item.count > 0"
                      :x="mBarX(i) + mBarW/2" :y="mBarY(item.count) - 5"
                      text-anchor="middle" font-size="10" font-weight="700" fill="#1B3D6E">
                      {{ item.count }}
                    </text>
                    <text :x="mBarX(i) + mBarW/2" :y="158"
                      text-anchor="middle" font-size="9" fill="#5B7A96">
                      {{ item.label }}
                    </text>
                  </g>
                  <line x1="0" y1="148" x2="500" y2="148" stroke="#C8D8E8" stroke-width="1.5"/>
                </template>
              </svg>
            </div>
          </div>

        </div>

        <!-- Commissions par mois (ligne dédiée) -->
        <div class="chart-card chart-card--commission">
          <div class="commission-header">
            <h3 class="chart-title commission-title">
              <span class="commission-icon">💰</span>
              Commissions gagnées par mois
            </h3>
            <div class="commission-total-badge">
              Total : <strong>{{ fmtFCFA(charts?.totalCommission ?? 0) }}</strong>
            </div>
          </div>
          <div class="chart-body chart-body--commission">
            <svg viewBox="0 0 700 160" class="chart-svg" preserveAspectRatio="xMidYMid meet">
              <template v-if="commissionBarData.some(d => d.commission > 0)">
                <!-- Grille horizontale -->
                <line v-for="g in 4" :key="g"
                  x1="0" :y1="20 + (4-g)*(100/4)"
                  x2="700" :y2="20 + (4-g)*(100/4)"
                  stroke="#E8F4EC" stroke-width="1"/>
                <!-- Barres -->
                <g v-for="(item, i) in commissionBarData" :key="i">
                  <rect
                    :x="cBarX(i)" :y="cBarY(item.commission)"
                    :width="cBarW" :height="cBarH(item.commission)"
                    fill="url(#commGrad)" rx="3">
                    <title>{{ item.label }} : {{ fmtFCFA(item.commission) }}</title>
                  </rect>
                  <text v-if="item.commission > 0"
                    :x="cBarX(i) + cBarW/2" :y="cBarY(item.commission) - 4"
                    text-anchor="middle" font-size="8.5" font-weight="700" fill="#1a7a40">
                    {{ shortAmount(item.commission) }}
                  </text>
                  <text :x="cBarX(i) + cBarW/2" :y="138"
                    text-anchor="middle" font-size="9" fill="#5B7A96">
                    {{ item.label }}
                  </text>
                </g>
                <line x1="0" y1="120" x2="700" y2="120" stroke="#B8D8C0" stroke-width="1.5"/>
                <!-- Dégradé vert -->
                <defs>
                  <linearGradient id="commGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stop-color="#22C55E"/>
                    <stop offset="100%" stop-color="#16A34A"/>
                  </linearGradient>
                </defs>
              </template>
              <text v-else x="350" y="80" text-anchor="middle" fill="#B0C4D8" font-size="13">
                Aucune commission enregistrée
              </text>
            </svg>
          </div>
        </div>

        <!-- Ligne 2 -->
        <div class="charts-row charts-row--3">

          <!-- Répartition couverture (donut) -->
          <div class="chart-card">
            <h3 class="chart-title">Répartition par couverture</h3>
            <div class="chart-body chart-body--donut">
              <svg viewBox="0 0 200 200" class="donut-svg" preserveAspectRatio="xMidYMid meet">
                <circle cx="100" cy="100" r="70" fill="none" stroke="#E8F0F8" stroke-width="38"/>
                <circle v-for="(seg, i) in donutSegs" :key="i"
                  cx="100" cy="100" r="70" fill="none"
                  :stroke="seg.color" stroke-width="38"
                  :stroke-dasharray="`${seg.dash} ${C_DON}`"
                  :stroke-dashoffset="seg.offset"
                  transform="rotate(-90 100 100)"
                  style="transition: stroke-dasharray 0.4s"/>
                <text x="100" y="96" text-anchor="middle" font-size="26" font-weight="800" fill="#1B3D6E">{{ totalCov }}</text>
                <text x="100" y="114" text-anchor="middle" font-size="10" fill="#5B7A96">contrats</text>
              </svg>
              <div class="donut-legend">
                <div v-for="seg in donutSegs" :key="seg.label" class="leg-row">
                  <span class="leg-dot" :style="{ background: seg.color }"/>
                  <span class="leg-lbl">{{ seg.label }}</span>
                  <span class="leg-pct">{{ seg.pct }}%</span>
                </div>
                <div class="leg-row leg-row--total">
                  <span class="leg-dot" style="background:transparent"/>
                  <span class="leg-lbl">Total</span>
                  <span class="leg-pct">{{ totalCov }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Primes par formule -->
          <div class="chart-card">
            <h3 class="chart-title">Primes totales par formule</h3>
            <div class="chart-body">
              <svg viewBox="0 0 500 190" class="chart-svg" preserveAspectRatio="xMidYMid meet">
                <template v-if="premiumBarData.length">
                  <line v-for="g in 4" :key="g"
                    x1="0" :y1="28 + (4-g)*(120/4)"
                    x2="500" :y2="28 + (4-g)*(120/4)"
                    stroke="#E8F0F8" stroke-width="1"/>
                  <g v-for="(item, i) in premiumBarData" :key="i">
                    <rect
                      :x="pBarX(i)" :y="pBarY(item.total)"
                      :width="pBarW" :height="pBarH(item.total)"
                      fill="#3B9DD6" rx="3">
                      <title>{{ item.name }} : {{ fmtFCFA(item.total) }}</title>
                    </rect>
                    <text :x="pBarX(i) + pBarW/2" :y="pBarY(item.total) - 5"
                      text-anchor="middle" font-size="9" font-weight="700" fill="#1B3D6E">
                      {{ shortAmount(item.total) }}
                    </text>
                    <text :x="pBarX(i) + pBarW/2" :y="165"
                      text-anchor="middle" font-size="9" fill="#5B7A96"
                      :transform="`rotate(-38,${pBarX(i)+pBarW/2},165)`">
                      {{ trunc(item.name, 9) }}
                    </text>
                  </g>
                  <line x1="0" y1="148" x2="500" y2="148" stroke="#C8D8E8" stroke-width="1.5"/>
                </template>
                <text v-else x="250" y="100" text-anchor="middle" fill="#B0C4D8" font-size="13">Aucune donnée</text>
              </svg>
            </div>
          </div>

          <!-- Contrats par tranche d'âge (butterfly) -->
          <div class="chart-card">
            <h3 class="chart-title">Contrats par tranche d'âge</h3>
            <div class="chart-body">
              <svg viewBox="0 0 420 240" class="chart-svg chart-svg--age" preserveAspectRatio="xMidYMid meet">
                <g transform="translate(390,4)">
                  <circle cx="12" cy="6" r="5" fill="none" stroke="#5B7A96" stroke-width="1.5"/>
                  <path d="M4 22v-2a8 8 0 0 1 16 0v2" fill="none" stroke="#5B7A96" stroke-width="1.5"/>
                </g>
                <line x1="190" y1="0" x2="190" y2="235" stroke="#C8D8E8" stroke-width="1.5"/>
                <line v-for="i in 7" :key="i" x1="0" :y1="(i-1)*37" x2="420" :y2="(i-1)*37"
                  stroke="#F0F4F8" stroke-width="1"/>
                <g v-for="(item, i) in ageBarData" :key="i" :transform="`translate(0,${i*37+4})`">
                  <rect v-if="item.individuelle"
                    :x="188 - aBarW(item.individuelle)" :y="4"
                    :width="aBarW(item.individuelle)" :height="13"
                    fill="#1B75BC" rx="2"/>
                  <text v-if="item.individuelle"
                    :x="188 - aBarW(item.individuelle) - 4"
                    y="14" text-anchor="end" font-size="10" fill="#1B3D6E">
                    {{ item.individuelle }}
                  </text>
                  <text x="190" y="14" text-anchor="middle" font-size="10" fill="#5B7A96">
                    {{ item.label }}
                  </text>
                  <rect v-if="item.groupe"
                    x="192" :y="4"
                    :width="aBarW(item.groupe)" :height="13"
                    fill="#6ABDD6" rx="2"/>
                  <text v-if="item.groupe"
                    :x="192 + aBarW(item.groupe) + 4"
                    y="14" text-anchor="start" font-size="10" fill="#1B3D6E">
                    {{ item.groupe }}
                  </text>
                </g>
              </svg>
              <div class="age-legend">
                <span class="age-leg-item"><span class="age-dot" style="background:#1B75BC"/>Individuelle</span>
                <span class="age-leg-item"><span class="age-dot" style="background:#6ABDD6"/>Duo / Famille</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue';
import { distributeurService, type DistributeurStats, type DashboardCharts } from '@/services/distributeur.service';

// ── Constantes ────────────────────────────────────────────────────────────────
const year  = new Date().getFullYear();
const C_DON = 2 * Math.PI * 70;

const COVERAGES = [
  { value: 'individuelle', label: 'Individuelle' },
  { value: 'duo',          label: 'Duo'          },
  { value: 'famille',      label: 'Famille'      },
];

const DON_COLORS = ['#1B75BC', '#3B9DD6', '#6ABDD6'];

// ── État ──────────────────────────────────────────────────────────────────────
const loading = ref(true);
const stats   = ref<DistributeurStats | null>(null);
const charts  = ref<DashboardCharts | null>(null);

const hidCov  = reactive(new Set<string>());
const hidForm = reactive(new Set<string>());

// ── Filtres ───────────────────────────────────────────────────────────────────
const allFormulas = computed(() => charts.value?.byFormula.map(d => d.name) ?? []);

const toggleCov  = (v: string) => hidCov.has(v)  ? hidCov.delete(v)  : hidCov.add(v);
const toggleForm = (v: string) => hidForm.has(v) ? hidForm.delete(v) : hidForm.add(v);

// ── Helpers ───────────────────────────────────────────────────────────────────
const trunc = (s: string, n: number) => s.length > n ? s.slice(0, n) + '…' : s;

const fmtFCFA    = (v: number) => `${Math.round(v).toLocaleString('fr-FR')} FCFA`;
const shortAmount = (v: number) => {
  if (!v) return '0';
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace('.', ',')} M`;
  if (v >= 1_000)     return `${(v / 1_000).toFixed(0)} K`;
  return `${Math.round(v)}`;
};

// ── Données filtrées ──────────────────────────────────────────────────────────
const formulaBarData    = computed(() => (charts.value?.byFormula ?? []).filter(d => !hidForm.has(d.name)));
const monthBarData      = computed(() => charts.value?.byMonth ?? []);
const premiumBarData    = computed(() => (charts.value?.byFormula ?? []).filter(d => !hidForm.has(d.name)));
const commissionBarData = computed(() => charts.value?.byMonth ?? []);

const donutSegs = computed(() => {
  if (!charts.value) return [];
  const raw = [
    { label: 'Individuelle', key: 'individuelle' as const, color: DON_COLORS[0] },
    { label: 'Duo',          key: 'duo'          as const, color: DON_COLORS[1] },
    { label: 'Famille',      key: 'famille'      as const, color: DON_COLORS[2] },
  ].filter(d => !hidCov.has(d.key));
  const total = raw.reduce((s, d) => s + charts.value!.byCoverage[d.key], 0);
  if (!total) return [];
  let cum = 0;
  return raw.map(d => {
    const val  = charts.value!.byCoverage[d.key];
    const dash = (val / total) * C_DON;
    const seg  = { label: d.label, color: d.color, dash, offset: C_DON - cum, pct: Math.round((val / total) * 100) };
    cum += dash;
    return seg;
  });
});

const totalCov = computed(() => {
  if (!charts.value) return 0;
  const { individuelle, duo, famille } = charts.value.byCoverage;
  return [
    hidCov.has('individuelle') ? 0 : individuelle,
    hidCov.has('duo')          ? 0 : duo,
    hidCov.has('famille')      ? 0 : famille,
  ].reduce((s, v) => s + v, 0);
});

const ageBarData = computed(() =>
  (charts.value?.byAgeGroup ?? []).map(d => ({
    label:        d.label,
    individuelle: hidCov.has('individuelle') ? 0 : d.individuelle,
    groupe:       (hidCov.has('duo') && hidCov.has('famille')) ? 0 : d.groupe,
  })),
);

// ── Calculs SVG ───────────────────────────────────────────────────────────────
const PAD_L   = 5;
const BAR_GAP = 5;
const CHART_H = 120;
const BASE_Y  = 148;
const TOTAL_W = 490;

function barCalc(data: { count?: number; total?: number }[], key: 'count' | 'total') {
  const n    = Math.max(data.length, 1);
  const bw   = (TOTAL_W - (n - 1) * BAR_GAP) / n;
  const vals = data.map(d => (d as any)[key] as number);
  const mx   = Math.max(...vals, 1);
  return {
    w:    bw,
    barX: (i: number) => PAD_L + i * (bw + BAR_GAP),
    barH: (v: number) => Math.max((v / mx) * CHART_H, v > 0 ? 2 : 0),
    barY: (v: number) => BASE_Y - Math.max((v / mx) * CHART_H, v > 0 ? 2 : 0),
  };
}

const fCalc = computed(() => barCalc(formulaBarData.value, 'count'));
const fBarW = computed(() => fCalc.value.w);
const fBarX = (i: number) => fCalc.value.barX(i);
const fBarH = (v: number) => fCalc.value.barH(v);
const fBarY = (v: number) => fCalc.value.barY(v);

const mCalc = computed(() => barCalc(monthBarData.value, 'count'));
const mBarW = computed(() => mCalc.value.w);
const mBarX = (i: number) => mCalc.value.barX(i);
const mBarH = (v: number) => mCalc.value.barH(v);
const mBarY = (v: number) => mCalc.value.barY(v);

const pCalc = computed(() => barCalc(premiumBarData.value, 'total'));
const pBarW = computed(() => pCalc.value.w);
const pBarX = (i: number) => pCalc.value.barX(i);
const pBarH = (v: number) => pCalc.value.barH(v);
const pBarY = (v: number) => pCalc.value.barY(v);

const ageMaxVal = computed(() =>
  Math.max(...(ageBarData.value.flatMap(d => [d.individuelle, d.groupe])), 1),
);
const A_MAX_W = 178;
const aBarW = (v: number) => (v / ageMaxVal.value) * A_MAX_W;

// ── Commissions bar chart (700 px wide, 100 px haut, base à y=120) ───────────
const C_CHART_H = 100;
const C_BASE_Y  = 120;
const C_TOTAL_W = 690;
const C_PAD_L   = 5;
const C_GAP     = 4;

const cCalc = computed(() => {
  const data = commissionBarData.value;
  const n    = Math.max(data.length, 1);
  const bw   = (C_TOTAL_W - (n - 1) * C_GAP) / n;
  const mx   = Math.max(...data.map(d => d.commission), 1);
  return {
    w:    bw,
    barX: (i: number) => C_PAD_L + i * (bw + C_GAP),
    barH: (v: number) => Math.max((v / mx) * C_CHART_H, v > 0 ? 2 : 0),
    barY: (v: number) => C_BASE_Y - Math.max((v / mx) * C_CHART_H, v > 0 ? 2 : 0),
  };
});

const cBarW = computed(() => cCalc.value.w);
const cBarX = (i: number) => cCalc.value.barX(i);
const cBarH = (v: number) => cCalc.value.barH(v);
const cBarY = (v: number) => cCalc.value.barY(v);

// ── Chargement ────────────────────────────────────────────────────────────────
onMounted(async () => {
  loading.value = true;
  try {
    const [sRes, cRes] = await Promise.all([
      distributeurService.getStats(),
      distributeurService.getCharts(),
    ]);
    stats.value  = sRes.data;
    charts.value = (cRes as any).data;
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* ══ PAGE ═══════════════════════════════════════════════════════════════════ */
.db-page {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: #E8EFF8;
  min-height: 100%;
}

/* ══ HEADER ═════════════════════════════════════════════════════════════════ */
.db-header {
  display: flex;
  align-items: stretch;
  background: #1B3460;
  padding: 0 16px;
  gap: 12px;
  flex-shrink: 0;
}

.db-header-left {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.db-title-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #243E77;
  color: #fff;
  font-size: 0.9rem;
  font-weight: 700;
  padding: 14px 18px;
  border-radius: 4px;
  white-space: nowrap;
}

.db-year {
  font-weight: 400;
  color: rgba(255,255,255,0.6);
  margin-left: 2px;
}

.db-kpi-strip {
  display: flex;
  align-items: center;
  flex: 1;
  overflow-x: auto;
}

.kpi-sep {
  width: 1px;
  background: rgba(255,255,255,0.15);
  height: 36px;
  flex-shrink: 0;
}

.kpi-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  gap: 2px;
  flex-shrink: 0;
}

.kpi-tile--wide  { padding: 10px 24px; }
.kpi-tile--green .kpi-val { color: #4ade80; }
.kpi-tile--green .kpi-lbl { color: rgba(200,255,200,0.7); }

.kpi-lbl {
  font-size: 0.68rem;
  color: rgba(255,255,255,0.6);
  text-align: center;
  line-height: 1.2;
  white-space: nowrap;
}

.kpi-val {
  font-size: 1.4rem;
  font-weight: 800;
  color: #fff;
  line-height: 1;
  white-space: nowrap;
}

.kpi-skel {
  width: 50px;
  height: 28px;
  background: rgba(255,255,255,0.1);
  border-radius: 4px;
  animation: pulse 1.2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
}

/* ══ LOADING ════════════════════════════════════════════════════════════════ */
.db-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 80px;
  color: #5B7A96;
  font-size: 0.9rem;
}

.spin-ring {
  width: 24px; height: 24px;
  border-radius: 50%;
  border: 3px solid #C8D8E8;
  border-top-color: #3B9DD6;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ══ BODY ════════════════════════════════════════════════════════════════════ */
.db-body {
  display: flex;
  flex: 1;
  gap: 0;
  min-height: 0;
}

/* ── FILTRES ─────────────────────────────────────────────────────────────── */
.db-filters {
  width: 210px;
  flex-shrink: 0;
  background: #fff;
  border-right: 1px solid #D0DDE8;
  padding: 12px 0;
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow-y: auto;
}

.filt-block {
  padding: 12px 14px;
  border-bottom: 1px solid #E8F0F8;
}

.filt-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.filt-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #1B3D6E;
  letter-spacing: 0.02em;
}

.filt-icons {
  display: flex;
  gap: 4px;
  color: #8AAABF;
}

.cov-btns {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.cov-btn {
  padding: 5px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1.5px solid #C8D8E8;
  border-radius: 4px;
  background: #f5f8fc;
  color: #8AAABF;
  cursor: pointer;
  transition: all 0.15s;
  font-family: inherit;
}

.cov-btn--on {
  background: #3B9DD6;
  border-color: #3B9DD6;
  color: #fff;
}

.formula-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.formula-item {
  padding: 5px 10px;
  font-size: 0.8rem;
  font-weight: 500;
  color: #8AAABF;
  background: #f5f8fc;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
  user-select: none;
}

.formula-item--on {
  background: #DFF0FA;
  color: #1B75BC;
  font-weight: 600;
}

.formula-item:hover { background: #EBF5FC; }

/* ── GRAPHIQUES ──────────────────────────────────────────────────────────── */
.db-charts {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  overflow-y: auto;
}

.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.charts-row--3 {
  grid-template-columns: 1fr 1.4fr 1.4fr;
}

.chart-card {
  background: #fff;
  border-radius: 6px;
  border: 1px solid #D8E6F0;
  box-shadow: 0 1px 4px rgba(27,61,110,0.06);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chart-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #1B3D6E;
  padding: 10px 14px 8px;
  margin: 0;
  border-bottom: 1px solid #EBF2F8;
  background: #FAFCFE;
}

.chart-body {
  flex: 1;
  padding: 10px 14px;
  display: flex;
  align-items: flex-end;
  min-height: 0;
}

.chart-body--donut {
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.chart-svg {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}

.chart-svg--age { min-height: 230px; }

.donut-svg {
  width: 130px;
  height: 130px;
  flex-shrink: 0;
}

.donut-legend {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 0 4px;
}

.leg-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.75rem;
}

.leg-row--total {
  border-top: 1px solid #E8F0F8;
  margin-top: 2px;
  padding-top: 4px;
  font-weight: 700;
  color: #1B3D6E;
}

.leg-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

.leg-lbl {
  flex: 1;
  color: #5B7A96;
  font-size: 0.72rem;
}

.leg-pct {
  color: #1B3D6E;
  font-weight: 700;
  font-size: 0.75rem;
}

.age-legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 4px 0 0 0;
  flex-shrink: 0;
}

.age-leg-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72rem;
  color: #5B7A96;
}

.age-dot {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}

/* ── Commission chart ────────────────────────────────────────────────────── */
.chart-card--commission {
  grid-column: 1 / -1;
}

.commission-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px 8px;
  border-bottom: 1px solid #EBF2F8;
  background: linear-gradient(90deg, #f0fdf4 0%, #FAFCFE 100%);
}

.commission-title {
  border: none;
  background: transparent;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.commission-icon { font-size: 16px; }

.commission-total-badge {
  font-size: 0.78rem;
  color: #16a34a;
  background: #dcfce7;
  border: 1px solid #bbf7d0;
  border-radius: 20px;
  padding: 3px 12px;
  white-space: nowrap;
}

.commission-total-badge strong { font-weight: 700; }

.chart-body--commission {
  align-items: flex-end;
  padding: 8px 14px 14px;
}

/* ══ RESPONSIVE ═════════════════════════════════════════════════════════════ */
@media (max-width: 1024px) {
  .charts-row { grid-template-columns: 1fr; }
  .charts-row--3 { grid-template-columns: 1fr; }
  .db-filters { width: 180px; }
}

@media (max-width: 768px) {
  .db-body { flex-direction: column; }
  .db-filters { width: 100%; border-right: none; border-bottom: 1px solid #D0DDE8; }
  .db-header { flex-direction: column; padding: 10px; }
  .db-kpi-strip { flex-wrap: wrap; }
}
</style>
