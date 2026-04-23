<template>
  <div class="hrq">
    <!-- Header -->
    <div class="hrq-header">
      <span class="hrq-icon">🩺</span>
      <div>
        <h2 class="hrq-title">Questionnaire médical — Assurance Maladie</h2>
        <p class="hrq-sub">
          Cochez les pathologies dont l'assuré est actuellement atteint.
          Cette déclaration est obligatoire (grille d'assurabilité CIMA).
        </p>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="hrq-loader">
      <div class="spinner" />
      <span>Chargement du questionnaire…</span>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="hrq-error">
      <span>⚠️ {{ loadError }}</span>
      <button type="button" class="retry-btn" @click="loadPathologies">Réessayer</button>
    </div>

    <!-- Pathology grid -->
    <div v-else class="hrq-body">
      <!-- "No condition" shortcut -->
      <label class="none-card" :class="{ 'none-card--active': noneSelected }">
        <input type="checkbox" :checked="noneSelected" @change="toggleNone" />
        <div>
          <span class="none-title">Aucune pathologie à déclarer</span>
          <span class="none-desc">Cochez cette case si l'assuré est en bonne santé.</span>
        </div>
      </label>

      <!-- Categories -->
      <fieldset
        v-for="group in groupedPathologies"
        :key="group.category"
        class="category"
        :disabled="noneSelected"
      >
        <legend class="category-title">{{ group.category }}</legend>
        <div class="path-list">
          <div
            v-for="p in group.items"
            :key="p.code"
            class="path-item-wrap"
            :class="{ 'path-item-wrap--expanded': isOtherPathology(p) && selected.has(p.code) }"
          >
            <label
              class="path-item"
              :class="{ 'path-item--active': selected.has(p.code) }"
            >
              <input
                type="checkbox"
                :checked="selected.has(p.code)"
                @change="toggle(p.code)"
              />
              <div class="path-body">
                <span class="path-label">{{ p.label }}</span>
              </div>
            </label>
            <!-- Champ libre — en dehors du <label> pour éviter tout conflit de clic -->
            <input
              v-if="isOtherPathology(p) && selected.has(p.code)"
              v-model="otherTexts[p.code]"
              type="text"
              class="other-input"
              placeholder="Précisez le nom de la maladie…"
            />
          </div>
        </div>
      </fieldset>
    </div>

    <!-- Actions -->
    <div class="hrq-actions">
      <SButton variant="outline" @click="$emit('cancel')">← Annuler</SButton>
      <SButton
        variant="primary"
        size="lg"
        :loading="submitting"
        :disabled="!canSubmit"
        @click="submit"
      >
        Évaluer mon assurabilité
      </SButton>
    </div>

    <p class="hrq-note">
      🔒 Vos réponses sont confidentielles et utilisées uniquement pour déterminer
      les conditions de votre contrat, conformément au Code CIMA (art. 62).
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import SButton from '@/components/ui/SButton.vue';
import { productsService } from '@/services/products.service';
import type { HealthPathology, HealthRiskAssessment } from '@/services/products.service';

const props = defineProps<{
  productSlug: string;
}>();

const emit = defineEmits<{
  submit: [payload: { assessment: HealthRiskAssessment; pathologyCodes: string[]; otherTexts: Record<string, string> }];
  cancel: [];
}>();

// ── State ──────────────────────────────────────────────────────────────────
const loading = ref(true);
const loadError = ref('');
const submitting = ref(false);
const pathologies = ref<HealthPathology[]>([]);
const selected = ref<Set<string>>(new Set());
const noneSelected = ref(false);
// Textes libres pour les pathologies "Autres…"
const otherTexts = reactive<Record<string, string>>({});

// ── Data load ──────────────────────────────────────────────────────────────
async function loadPathologies() {
  loading.value = true;
  loadError.value = '';
  try {
    const res = await productsService.getHealthPathologies(props.productSlug);
    pathologies.value = res.data;
  } catch (e: any) {
    loadError.value = e?.message || 'Impossible de charger le questionnaire.';
  } finally {
    loading.value = false;
  }
}

onMounted(loadPathologies);

// ── Grouping ───────────────────────────────────────────────────────────────
const groupedPathologies = computed(() => {
  const map = new Map<string, HealthPathology[]>();
  for (const p of pathologies.value) {
    const list = map.get(p.category) ?? [];
    list.push(p);
    map.set(p.category, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, items]) => ({ category: prettyCategory(category), items }));
});

function prettyCategory(raw: string): string {
  // "1-Cardiovasculaires" → "Cardiovasculaires"
  return raw.replace(/^\d+-\s*/, '');
}

// ── Helpers ────────────────────────────────────────────────────────────────
/** Retourne true si la pathologie est de type "Autres…" (saisie libre) */
function isOtherPathology(p: HealthPathology): boolean {
  return p.label.toLowerCase().startsWith('autre');
}

// ── Interactions ───────────────────────────────────────────────────────────
function toggle(code: string) {
  if (noneSelected.value) noneSelected.value = false;
  if (selected.value.has(code)) {
    selected.value.delete(code);
    delete otherTexts[code]; // nettoie le texte libre si décoché
  } else {
    selected.value.add(code);
  }
  selected.value = new Set(selected.value); // réactivité Set
}

function toggleNone() {
  noneSelected.value = !noneSelected.value;
  if (noneSelected.value) {
    selected.value = new Set();
    Object.keys(otherTexts).forEach(k => delete otherTexts[k]);
  }
}

const canSubmit = computed(() => noneSelected.value || selected.value.size > 0);

// ── Submit → API assess-risk ───────────────────────────────────────────────
async function submit() {
  if (!canSubmit.value) return;
  submitting.value = true;
  try {
    const codes = Array.from(selected.value);
    const res = await productsService.assessHealthRisk(props.productSlug, codes);
    emit('submit', { assessment: res.data, pathologyCodes: codes, otherTexts: { ...otherTexts } });
  } catch (e: any) {
    loadError.value = e?.message || "Erreur lors de l'évaluation du risque.";
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.hrq { display: grid; gap: var(--space-6); }

/* Header */
.hrq-header {
  display: flex; gap: var(--space-4); align-items: flex-start;
  padding: var(--space-5) var(--space-6);
  background: linear-gradient(135deg, #14B8A6 0%, #0F766E 100%);
  color: white; border-radius: var(--radius-2xl);
}
.hrq-icon { font-size: 2rem; }
.hrq-title { font-size: var(--text-xl); font-weight: var(--font-bold); color: white; margin: 0 0 4px; }
.hrq-sub { color: rgba(255,255,255,0.9); font-size: var(--text-sm); margin: 0; line-height: 1.5; }

/* States */
.hrq-loader { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-8); justify-content: center; color: var(--color-text-secondary); }
.spinner { width: 28px; height: 28px; border: 3px solid var(--color-border); border-top-color: #14B8A6; border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.hrq-error { background: #FEF2F2; color: #991B1B; padding: var(--space-4); border-radius: var(--radius-lg); display: flex; justify-content: space-between; align-items: center; gap: var(--space-4); }
.retry-btn { background: #991B1B; color: white; border: none; padding: 6px 12px; border-radius: var(--radius-md); font-weight: var(--font-semibold); cursor: pointer; }

/* None shortcut */
.none-card {
  display: flex; gap: var(--space-4); align-items: flex-start;
  padding: var(--space-5);
  background: #ECFDF5; border: 2px solid #A7F3D0; border-radius: var(--radius-xl);
  cursor: pointer; transition: all .15s;
}
.none-card:hover { border-color: #10B981; }
.none-card--active { background: #D1FAE5; border-color: #059669; }
.none-card input { width: 20px; height: 20px; accent-color: #059669; margin-top: 2px; flex-shrink: 0; }
.none-title { display: block; font-weight: var(--font-bold); color: #065F46; font-size: var(--text-base); margin-bottom: 2px; }
.none-desc { display: block; color: #047857; font-size: var(--text-sm); }

/* Category grid */
.hrq-body { display: grid; gap: var(--space-5); }
.category {
  border: 1px solid var(--color-border); border-radius: var(--radius-xl);
  padding: var(--space-5); background: var(--color-surface);
}
.category[disabled] { opacity: 0.45; pointer-events: none; }
.category-title {
  font-size: var(--text-sm); font-weight: var(--font-bold); color: #14B8A6;
  text-transform: uppercase; letter-spacing: .05em;
  padding: 2px 10px; background: #F0FDFA; border-radius: var(--radius-md);
}
.path-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: var(--space-3); margin-top: var(--space-4); }
.path-item {
  display: flex; gap: var(--space-3); align-items: flex-start;
  padding: var(--space-3); border: 2px solid var(--color-border); border-radius: var(--radius-lg);
  background: var(--color-bg); cursor: pointer; transition: all .15s;
}
.path-item:hover { border-color: #14B8A6; }
.path-item--active { border-color: #14B8A6; background: #F0FDFA; }
.path-item input { width: 18px; height: 18px; accent-color: #14B8A6; margin-top: 2px; flex-shrink: 0; }
.path-body { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.path-label { font-size: var(--text-sm); color: var(--color-text); line-height: 1.4; }
/* Wrapper pour chaque pathologie (label + champ libre éventuel) */
.path-item-wrap { display: flex; flex-direction: column; gap: var(--space-2); }
.path-item-wrap--expanded { grid-column: 1 / -1; }

/* Le label-checkbox prend toute la largeur dans le wrapper */
.path-item-wrap .path-item { width: 100%; }

.other-input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: 1.5px solid #14B8A6;
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  font-family: inherit;
  background: white;
  color: var(--color-text);
  outline: none;
  box-sizing: border-box;
  transition: border-color .15s, box-shadow .15s;
}
.other-input::placeholder { color: var(--color-text-secondary); }
.other-input:focus { border-color: #0F766E; box-shadow: 0 0 0 3px rgba(20,184,166,0.15); }
.path-level {
  display: inline-block; align-self: flex-start;
  font-size: 0.65rem; font-weight: var(--font-bold); padding: 2px 6px; border-radius: var(--radius-sm);
  text-transform: uppercase; letter-spacing: .05em;
}
.path-level[data-level="1"] { background: #DCFCE7; color: #166534; }
.path-level[data-level="2"] { background: #FEF3C7; color: #92400E; }
.path-level[data-level="3"] { background: #FED7AA; color: #9A3412; }
.path-level[data-level="4"] { background: #FECACA; color: #991B1B; }
.path-level[data-level="5"] { background: #1F2937; color: #F9FAFB; }

/* Actions */
.hrq-actions { display: flex; justify-content: flex-end; gap: var(--space-4); padding-top: var(--space-4); border-top: 1px solid var(--color-border); }
.hrq-note { font-size: var(--text-xs); color: var(--color-text-secondary); text-align: center; margin: 0; }

@media (max-width: 640px) {
  .hrq-header { flex-direction: column; gap: var(--space-2); }
  .path-list { grid-template-columns: 1fr; }
  .hrq-actions { flex-direction: column-reverse; }
  .hrq-actions .btn { width: 100%; }
}
</style>
