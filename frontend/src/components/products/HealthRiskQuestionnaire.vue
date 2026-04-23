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
          <strong class="hrq-warning">⚠️ En cas de fausse déclaration ou de mensonge, cela annule automatiquement le contrat.</strong>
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
      <!-- Légende des personnes couvertes (multi-personnes uniquement) -->
      <div v-if="persons.length > 1 && !noneSelected" class="persons-legend">
        <div class="persons-legend-header">
          <span class="persons-legend-icon">👥</span>
          <div>
            <p class="persons-legend-title">Personnes couvertes</p>
            <p class="persons-legend-sub">Sur chaque pathologie cochée, indiquez la/les personne(s) concernée(s).</p>
          </div>
        </div>
        <div class="persons-legend-list">
          <span v-for="p in persons" :key="p.id" class="person-legend-item">
            <span class="person-legend-dot" :style="{ background: p.color }"></span>
            <span class="person-legend-label">{{ p.label }}</span>
          </span>
        </div>
      </div>

      <!-- "No condition" shortcut -->
      <label class="none-card" :class="{ 'none-card--active': noneSelected }">
        <input type="checkbox" :checked="noneSelected" @change="toggleNone" />
        <div>
          <span class="none-title">Aucune pathologie à déclarer</span>
          <span class="none-desc">Cochez cette case si l'assuré est en bonne santé.</span>
        </div>
      </label>

      <!-- Categories — masquées quand "Aucune pathologie" est coché -->
      <template v-if="!noneSelected">
      <fieldset
        v-for="group in groupedPathologies"
        :key="group.category"
        class="category"
      >
        <legend class="category-title">{{ group.category }}</legend>
        <div class="path-list">
          <div
            v-for="p in group.items"
            :key="p.code"
            class="path-item-wrap"
            :class="{ 'path-item-wrap--expanded': selected.has(p.code) && (isOtherPathology(p) || persons.length > 1) }"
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
                <!-- Pastilles des personnes assignées (aperçu) -->
                <span v-if="selected.has(p.code) && persons.length > 1 && (assignments[p.code]?.length ?? 0) > 0" class="path-dots">
                  <span
                    v-for="pid in assignments[p.code]"
                    :key="pid"
                    class="path-dot"
                    :style="{ background: personColor(pid) }"
                    :title="personLabel(pid)"
                  ></span>
                </span>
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
            <!-- Attribution par personne (multi-personnes uniquement) -->
            <div v-if="selected.has(p.code) && persons.length > 1" class="person-chips">
              <span class="person-chips-label">Qui est concerné ? <span class="required-star">*</span></span>
              <div class="person-chips-list">
                <button
                  v-for="person in persons"
                  :key="person.id"
                  type="button"
                  class="color-chip"
                  :class="{ 'color-chip--active': isAssigned(p.code, person.id) }"
                  :style="{ background: person.color }"
                  :title="person.label"
                  :aria-label="person.label"
                  @click.stop="toggleAssignment(p.code, person.id)"
                >
                  <span v-if="isAssigned(p.code, person.id)" class="color-chip-check">✓</span>
                </button>
              </div>
              <p v-if="isMissingAssignment(p.code)" class="assignment-error">⚠️ Sélectionnez au moins une personne concernée.</p>
            </div>
          </div>
        </div>
      </fieldset>
      </template>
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

export type HealthPerson = { id: string; label: string; color: string; type: string };

const props = withDefaults(defineProps<{
  productSlug: string;
  persons?: HealthPerson[];
}>(), {
  persons: () => [],
});

const emit = defineEmits<{
  submit: [payload: {
    assessment: HealthRiskAssessment;
    pathologyCodes: string[];
    otherTexts: Record<string, string>;
    pathologyAssignments: Record<string, string[]>;
  }];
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
// Attribution d'une pathologie à une ou plusieurs personnes (par ID)
const assignments = reactive<Record<string, string[]>>({});
// Marque les pathologies déjà tentées de valider pour afficher les erreurs
const touchedSubmit = ref(false);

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

// ── Helpers personnes ──────────────────────────────────────────────────────
function personColor(id: string): string {
  return props.persons.find(p => p.id === id)?.color ?? '#9CA3AF';
}
function personLabel(id: string): string {
  return props.persons.find(p => p.id === id)?.label ?? '';
}
function isAssigned(code: string, personId: string): boolean {
  return assignments[code]?.includes(personId) ?? false;
}
function isMissingAssignment(code: string): boolean {
  if (!touchedSubmit.value) return false;
  if (props.persons.length <= 1) return false;
  return !assignments[code] || assignments[code].length === 0;
}

// ── Interactions ───────────────────────────────────────────────────────────
function toggle(code: string) {
  if (noneSelected.value) noneSelected.value = false;
  if (selected.value.has(code)) {
    selected.value.delete(code);
    delete otherTexts[code]; // nettoie le texte libre si décoché
    delete assignments[code]; // nettoie les attributions
  } else {
    selected.value.add(code);
    // Auto-attribution si une seule personne couverte
    if (props.persons.length === 1) {
      assignments[code] = [props.persons[0].id];
    } else {
      assignments[code] = [];
    }
  }
  selected.value = new Set(selected.value); // réactivité Set
}

function toggleAssignment(code: string, personId: string) {
  if (!assignments[code]) assignments[code] = [];
  const idx = assignments[code].indexOf(personId);
  if (idx >= 0) assignments[code].splice(idx, 1);
  else assignments[code].push(personId);
}

function toggleNone() {
  noneSelected.value = !noneSelected.value;
  if (noneSelected.value) {
    selected.value = new Set();
    Object.keys(otherTexts).forEach(k => delete otherTexts[k]);
    Object.keys(assignments).forEach(k => delete assignments[k]);
    touchedSubmit.value = false;
  }
}

// Bouton autorisé si au moins quelque chose est coché (les erreurs fines seront
// affichées à la soumission).
const canSubmit = computed(() => noneSelected.value || selected.value.size > 0);

// Validation réelle, utilisée à la soumission
function isFormValid(): boolean {
  if (noneSelected.value) return true;
  if (selected.value.size === 0) return false;
  if (props.persons.length > 1) {
    for (const code of selected.value) {
      if (!assignments[code] || assignments[code].length === 0) return false;
    }
  }
  return true;
}

// ── Submit → API assess-risk ───────────────────────────────────────────────
async function submit() {
  touchedSubmit.value = true;
  if (!isFormValid()) {
    // Scrolle vers la première erreur pour que l'utilisateur la voie
    setTimeout(() => {
      document.querySelector('.assignment-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 0);
    return;
  }
  submitting.value = true;
  try {
    const codes = Array.from(selected.value);
    const res = await productsService.assessHealthRisk(props.productSlug, codes);
    // Construire les attributions finales
    const finalAssignments: Record<string, string[]> = {};
    codes.forEach(c => {
      if (props.persons.length === 1) {
        finalAssignments[c] = [props.persons[0].id];
      } else if (props.persons.length > 1) {
        finalAssignments[c] = [...(assignments[c] ?? [])];
      } else {
        finalAssignments[c] = [];
      }
    });
    emit('submit', {
      assessment: res.data,
      pathologyCodes: codes,
      otherTexts: { ...otherTexts },
      pathologyAssignments: finalAssignments,
    });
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
.hrq-sub { color: rgba(255,255,255,0.9); font-size: var(--text-sm); margin: 0; line-height: 1.7; }
.hrq-warning { display: block; margin-top: 6px; color: #FEF08A; font-size: var(--text-sm); font-weight: var(--font-bold); }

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

/* Légende des personnes couvertes */
.persons-legend {
  background: #F8FAFC;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-5);
  display: flex; flex-direction: column; gap: var(--space-4);
}
.persons-legend-header { display: flex; gap: var(--space-3); align-items: flex-start; }
.persons-legend-icon { font-size: 1.5rem; flex-shrink: 0; }
.persons-legend-title { font-size: var(--text-base); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 2px; }
.persons-legend-sub { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0; line-height: 1.4; }
.persons-legend-list { display: flex; flex-wrap: wrap; gap: var(--space-2) var(--space-3); }
.person-legend-item {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 6px 12px; background: white;
  border: 1px solid var(--color-border); border-radius: 999px;
  font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text);
}
.person-legend-dot { width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0; box-shadow: 0 0 0 2px white, 0 0 0 3px rgba(0,0,0,.08); }

/* Pastilles de personnes attribuées sur chaque pathologie */
.path-dots { display: inline-flex; gap: 4px; margin-top: 6px; }
.path-dot { width: 10px; height: 10px; border-radius: 50%; box-shadow: 0 0 0 2px white, 0 0 0 3px rgba(0,0,0,.1); }
.required-star { color: #EF4444; margin-left: 2px; }

/* Chips d'attribution par personne — pastilles colorées uniquement */
.person-chips { display: flex; flex-direction: column; gap: 6px; padding-top: var(--space-2); border-top: 1px dashed var(--color-border); }
.person-chips-label { font-size: var(--text-xs); font-weight: var(--font-bold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: .04em; }
.person-chips-list { display: flex; flex-wrap: wrap; gap: 8px; }
.color-chip {
  width: 28px; height: 28px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.9);
  box-shadow: 0 0 0 1.5px var(--color-border), 0 1px 2px rgba(0,0,0,.08);
  cursor: pointer; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  transition: transform .15s, box-shadow .15s;
  color: white; font-size: 0.85rem; font-weight: var(--font-bold);
}
.color-chip:hover { transform: scale(1.1); }
.color-chip--active {
  box-shadow: 0 0 0 2px white, 0 0 0 4px currentColor, 0 2px 6px rgba(0,0,0,.2);
  transform: scale(1.05);
}
.color-chip-check { line-height: 1; pointer-events: none; text-shadow: 0 1px 2px rgba(0,0,0,.3); }
.assignment-error { font-size: var(--text-xs); color: #EF4444; margin: 0; }

/* Category grid */
.hrq-body { display: grid; gap: var(--space-5); }
.category {
  border: 1px solid var(--color-border); border-radius: var(--radius-xl);
  padding: var(--space-5); background: var(--color-surface);
}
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
