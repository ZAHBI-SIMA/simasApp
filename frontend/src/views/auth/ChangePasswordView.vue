<template>
  <div class="cp-page">
    <div class="cp-card">

      <!-- Icône -->
      <div class="cp-icon-wrap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="28" height="28">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      </div>

      <!-- En-tête -->
      <div class="cp-header">
        <h1 class="cp-title">Modifier mon mot de passe</h1>
        <p class="cp-sub">
          {{ isForced
            ? 'Pour sécuriser votre compte, veuillez définir un nouveau mot de passe.'
            : 'Choisissez un mot de passe fort pour protéger votre compte.' }}
        </p>
      </div>

      <!-- Bannière premier login -->
      <div v-if="isForced" class="cp-alert cp-alert--info">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18" flex-shrink="0">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>Première connexion détectée — un changement de mot de passe est requis avant de continuer.</span>
      </div>

      <!-- Erreur globale -->
      <div v-if="errorMsg" class="cp-alert cp-alert--error">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>{{ errorMsg }}</span>
      </div>

      <!-- Succès -->
      <div v-if="success" class="cp-alert cp-alert--success">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
        <span>Mot de passe modifié avec succès ! Redirection…</span>
      </div>

      <!-- Formulaire -->
      <form v-if="!success" @submit.prevent="handleSubmit" class="cp-form" novalidate>

        <!-- Mot de passe actuel -->
        <div class="field-group">
          <label class="field-label">Mot de passe actuel</label>
          <div class="field-input-wrap" :class="{ 'field-input-wrap--error': errors.current }">
            <input
              v-model="form.current"
              :type="show.current ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="Votre mot de passe actuel"
              class="field-input"
              @input="errors.current = ''"
            />
            <button type="button" class="field-eye" @click="show.current = !show.current" tabindex="-1">
              <svg v-if="!show.current" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <p v-if="errors.current" class="field-error">{{ errors.current }}</p>
        </div>

        <!-- Nouveau mot de passe -->
        <div class="field-group">
          <label class="field-label">Nouveau mot de passe</label>
          <div class="field-input-wrap" :class="{ 'field-input-wrap--error': errors.newPwd }">
            <input
              v-model="form.newPwd"
              :type="show.newPwd ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Minimum 8 caractères"
              class="field-input"
              @input="errors.newPwd = ''"
            />
            <button type="button" class="field-eye" @click="show.newPwd = !show.newPwd" tabindex="-1">
              <svg v-if="!show.newPwd" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <p v-if="errors.newPwd" class="field-error">{{ errors.newPwd }}</p>

          <!-- Indicateur de force -->
          <div v-if="form.newPwd" class="strength-wrap">
            <div class="strength-bar">
              <span
                v-for="i in 4" :key="i"
                class="strength-seg"
                :class="strengthClass(i)"
              />
            </div>
            <span class="strength-label" :class="`strength-label--${strength.key}`">{{ strength.label }}</span>
          </div>

          <!-- Règles -->
          <ul class="rules-list">
            <li :class="rule(/.{8,}/)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
              8 caractères minimum
            </li>
            <li :class="rule(/[A-Z]/)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
              Une majuscule
            </li>
            <li :class="rule(/[a-z]/)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
              Une minuscule
            </li>
            <li :class="rule(/[0-9]/)">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="12" height="12"><polyline points="20 6 9 17 4 12"/></svg>
              Un chiffre
            </li>
          </ul>
        </div>

        <!-- Confirmer le mot de passe -->
        <div class="field-group">
          <label class="field-label">Confirmer le nouveau mot de passe</label>
          <div class="field-input-wrap" :class="{ 'field-input-wrap--error': errors.confirm }">
            <input
              v-model="form.confirm"
              :type="show.confirm ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Répétez le nouveau mot de passe"
              class="field-input"
              @input="errors.confirm = ''"
            />
            <button type="button" class="field-eye" @click="show.confirm = !show.confirm" tabindex="-1">
              <svg v-if="!show.confirm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <p v-if="errors.confirm" class="field-error">{{ errors.confirm }}</p>

          <!-- Indicateur correspondance -->
          <p v-if="form.confirm && form.newPwd" class="match-hint" :class="form.confirm === form.newPwd ? 'match-hint--ok' : 'match-hint--ko'">
            <svg v-if="form.confirm === form.newPwd" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="13" height="13"><polyline points="20 6 9 17 4 12"/></svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="13" height="13"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            {{ form.confirm === form.newPwd ? 'Les mots de passe correspondent' : 'Les mots de passe ne correspondent pas' }}
          </p>
        </div>

        <!-- Bouton -->
        <button type="submit" class="cp-btn" :disabled="loading || !canSubmit">
          <span v-if="loading" class="cp-spinner" />
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="16" height="16">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          {{ loading ? 'Enregistrement…' : 'Enregistrer le nouveau mot de passe' }}
        </button>

        <!-- Lien retour (si non forcé) -->
        <RouterLink v-if="!isForced" :to="{ name: 'ClientDashboard' }" class="cp-back">
          ← Retour au tableau de bord
        </RouterLink>

      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const router  = useRouter();
const auth    = useAuthStore();

const isForced = computed(() => auth.clientUser?.mustChangePassword === true);

const form = ref({ current: '', newPwd: '', confirm: '' });
const show = ref({ current: false, newPwd: false, confirm: false });
const errors  = ref({ current: '', newPwd: '', confirm: '' });
const errorMsg = ref('');
const loading  = ref(false);
const success  = ref(false);

// ── Règles mot de passe ───────────────────────────────────────────────────────
const rule = (regex: RegExp) =>
  regex.test(form.value.newPwd) ? 'rule rule--ok' : 'rule rule--ko';

const strengthScore = computed(() => {
  const p = form.value.newPwd;
  let score = 0;
  if (p.length >= 8)   score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[a-z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  return score;
});

const strength = computed(() => {
  const s = strengthScore.value;
  if (s <= 1) return { key: 'weak',   label: 'Faible'     };
  if (s === 2) return { key: 'fair',  label: 'Passable'   };
  if (s === 3) return { key: 'good',  label: 'Bon'        };
  return              { key: 'strong', label: 'Très fort' };
});

const strengthClass = (seg: number) => {
  const s = strengthScore.value;
  if (s === 0) return '';
  if (s <= 1) return seg <= 1 ? 'seg--weak'   : '';
  if (s === 2) return seg <= 2 ? 'seg--fair'  : '';
  if (s === 3) return seg <= 3 ? 'seg--good'  : '';
  return              seg <= 4 ? 'seg--strong' : '';
};

// ── Soumission activée si toutes les règles sont remplies ─────────────────────
const isValidPassword = computed(() =>
  /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{8,}$/.test(form.value.newPwd)
);

const canSubmit = computed(() =>
  form.value.current.length > 0 &&
  isValidPassword.value &&
  form.value.confirm === form.value.newPwd
);

// ── Validation locale ─────────────────────────────────────────────────────────
function validate(): boolean {
  let ok = true;
  if (!form.value.current) {
    errors.value.current = 'Le mot de passe actuel est requis.';
    ok = false;
  }
  if (!isValidPassword.value) {
    errors.value.newPwd = 'Le mot de passe ne respecte pas les règles requises.';
    ok = false;
  }
  if (form.value.newPwd === form.value.current) {
    errors.value.newPwd = 'Le nouveau mot de passe doit être différent de l\'actuel.';
    ok = false;
  }
  if (form.value.confirm !== form.value.newPwd) {
    errors.value.confirm = 'Les mots de passe ne correspondent pas.';
    ok = false;
  }
  return ok;
}

// ── Soumission ────────────────────────────────────────────────────────────────
const handleSubmit = async () => {
  errorMsg.value = '';
  if (!validate()) return;

  loading.value = true;
  try {
    await api.post('/auth/client/change-password', {
      currentPassword: form.value.current,
      newPassword:     form.value.newPwd,
    });

    // Mettre à jour le store — mustChangePassword passe à false
    if (auth.clientUser) {
      auth.clientUser.mustChangePassword = false;
    }

    success.value = true;
    setTimeout(() => router.push({ name: 'ClientDashboard' }), 1800);
  } catch (e: any) {
    errorMsg.value = e?.message ?? 'Une erreur est survenue. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* ── Mise en page ─────────────────────────────────────────────────────────── */
.cp-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
  background: var(--color-bg, #f8fafc);
}

.cp-card {
  width: 100%;
  max-width: 460px;
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e2e8f0);
  border-radius: var(--radius-2xl, 16px);
  padding: var(--space-8, 2rem);
  display: flex;
  flex-direction: column;
  gap: var(--space-5, 1.25rem);
  box-shadow: 0 4px 24px rgba(0,0,0,0.07);
}

/* ── Icône ────────────────────────────────────────────────────────────────── */
.cp-icon-wrap {
  width: 52px; height: 52px;
  background: color-mix(in srgb, var(--color-primary, #2563eb) 10%, transparent);
  border-radius: var(--radius-xl, 12px);
  display: flex; align-items: center; justify-content: center;
  color: var(--color-primary, #2563eb);
}

/* ── En-tête ──────────────────────────────────────────────────────────────── */
.cp-header { display: flex; flex-direction: column; gap: var(--space-1, 0.25rem); }

.cp-title {
  margin: 0;
  font-size: var(--text-xl, 1.25rem);
  font-weight: var(--font-bold, 700);
  color: var(--color-text, #1a202c);
}

.cp-sub {
  margin: 0;
  font-size: var(--text-sm, 0.875rem);
  color: var(--color-text-secondary, #718096);
  line-height: 1.5;
}

/* ── Alertes ──────────────────────────────────────────────────────────────── */
.cp-alert {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2, 0.5rem);
  padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
  border-radius: var(--radius-lg, 8px);
  font-size: var(--text-sm, 0.875rem);
  line-height: 1.5;
}

.cp-alert--info    { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; }
.cp-alert--error   { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; }
.cp-alert--success { background: #f0fdf4; border: 1px solid #bbf7d0; color: #16a34a; }
.cp-alert svg      { flex-shrink: 0; margin-top: 1px; }

/* ── Formulaire ───────────────────────────────────────────────────────────── */
.cp-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4, 1rem);
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1, 0.25rem);
}

.field-label {
  font-size: var(--text-sm, 0.875rem);
  font-weight: var(--font-medium, 500);
  color: var(--color-text, #1a202c);
}

.field-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1.5px solid var(--color-border, #e2e8f0);
  border-radius: var(--radius-md, 8px);
  background: var(--color-surface, #fff);
  transition: border-color 0.15s;
}
.field-input-wrap:focus-within {
  border-color: var(--color-primary, #2563eb);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary, #2563eb) 12%, transparent);
}
.field-input-wrap--error {
  border-color: #ef4444;
}
.field-input-wrap--error:focus-within {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239,68,68,0.12);
}

.field-input {
  flex: 1;
  padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
  padding-right: var(--space-10, 2.5rem);
  border: none;
  outline: none;
  background: transparent;
  font-size: var(--text-sm, 0.875rem);
  color: var(--color-text, #1a202c);
}
.field-input::placeholder { color: var(--color-text-secondary, #a0aec0); }

.field-eye {
  position: absolute;
  right: var(--space-3, 0.75rem);
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-secondary, #718096);
  padding: 4px;
  display: flex; align-items: center;
  transition: color 0.15s;
}
.field-eye:hover { color: var(--color-text, #1a202c); }

.field-error {
  margin: 0;
  font-size: var(--text-xs, 0.75rem);
  color: #ef4444;
}

/* ── Force du mot de passe ────────────────────────────────────────────────── */
.strength-wrap {
  display: flex;
  align-items: center;
  gap: var(--space-3, 0.75rem);
  margin-top: var(--space-1, 0.25rem);
}

.strength-bar {
  flex: 1;
  display: flex;
  gap: 4px;
}

.strength-seg {
  flex: 1;
  height: 4px;
  border-radius: 2px;
  background: var(--color-border, #e2e8f0);
  transition: background 0.2s;
}
.strength-seg.seg--weak   { background: #ef4444; }
.strength-seg.seg--fair   { background: #f97316; }
.strength-seg.seg--good   { background: #eab308; }
.strength-seg.seg--strong { background: #22c55e; }

.strength-label {
  font-size: var(--text-xs, 0.75rem);
  font-weight: var(--font-semibold, 600);
  min-width: 62px;
  text-align: right;
}
.strength-label--weak   { color: #ef4444; }
.strength-label--fair   { color: #f97316; }
.strength-label--good   { color: #eab308; }
.strength-label--strong { color: #22c55e; }

/* ── Règles ───────────────────────────────────────────────────────────────── */
.rules-list {
  margin: var(--space-1, 0.25rem) 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px var(--space-3, 0.75rem);
}

.rule {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: var(--text-xs, 0.75rem);
  color: var(--color-text-secondary, #718096);
  transition: color 0.15s;
}
.rule--ok { color: #16a34a; }
.rule--ko { color: var(--color-text-secondary, #9ca3af); }
.rule--ok svg { stroke: #16a34a; }
.rule--ko svg { opacity: 0.3; }

/* ── Correspondance ───────────────────────────────────────────────────────── */
.match-hint {
  margin: var(--space-1, 0.25rem) 0 0;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: var(--text-xs, 0.75rem);
  font-weight: var(--font-medium, 500);
}
.match-hint--ok { color: #16a34a; }
.match-hint--ko { color: #ef4444; }

/* ── Bouton ───────────────────────────────────────────────────────────────── */
.cp-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2, 0.5rem);
  width: 100%;
  padding: var(--space-3, 0.75rem) var(--space-4, 1rem);
  background: var(--color-primary, #2563eb);
  color: #fff;
  border: none;
  border-radius: var(--radius-md, 8px);
  font-size: var(--text-sm, 0.875rem);
  font-weight: var(--font-semibold, 600);
  cursor: pointer;
  transition: opacity 0.15s;
  margin-top: var(--space-1, 0.25rem);
}
.cp-btn:hover:not(:disabled) { opacity: 0.9; }
.cp-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.cp-spinner {
  width: 16px; height: 16px;
  border: 2px solid rgba(255,255,255,0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Retour ───────────────────────────────────────────────────────────────── */
.cp-back {
  display: block;
  text-align: center;
  font-size: var(--text-sm, 0.875rem);
  color: var(--color-text-secondary, #718096);
  text-decoration: none;
  padding-top: var(--space-1, 0.25rem);
  transition: color 0.15s;
}
.cp-back:hover { color: var(--color-primary, #2563eb); }
</style>
