<template>
  <div class="profil-view">

    <!-- Onglets -->
    <div class="tabs-bar">
      <button class="tab-btn" :class="{ 'tab-btn--active': activeTab === 'profil' }"    @click="activeTab = 'profil'"     type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        Mon profil
      </button>
      <button class="tab-btn" :class="{ 'tab-btn--active': activeTab === 'parametres' }" @click="activeTab = 'parametres'" type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        Paramètres
      </button>
      <button class="tab-btn" :class="{ 'tab-btn--active': activeTab === 'securite' }"  @click="activeTab = 'securite'"   type="button">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        Sécurité & mot de passe
      </button>
    </div>

    <!-- Informations personnelles -->
    <div class="form-card" v-if="activeTab === 'profil'">
      <div class="card-header">
        <div class="avatar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="40" height="40">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
        <div>
          <h2 class="card-title">Mon profil</h2>
          <p class="card-subtitle">Gestionnaire RelaxSanté</p>
        </div>
      </div>

      <form @submit.prevent="saveProfile" class="form-body">
        <div class="form-group">
          <label class="form-label">Nom complet</label>
          <input v-model="profile.fullName" type="text" class="form-input" required />
        </div>
        <div class="form-group">
          <label class="form-label">Adresse email</label>
          <input :value="profile.email" type="email" class="form-input form-input--readonly" readonly />
        </div>
        <div class="form-group">
          <label class="form-label">Rôle</label>
          <input :value="roleLabel" type="text" class="form-input form-input--readonly" readonly />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Membre depuis</label>
            <input :value="formatDate(profile.createdAt)" type="text" class="form-input form-input--readonly" readonly />
          </div>
          <div class="form-group">
            <label class="form-label">Dernière connexion</label>
            <input :value="profile.lastLoginAt ? formatDate(profile.lastLoginAt) : '—'" type="text" class="form-input form-input--readonly" readonly />
          </div>
        </div>

        <p v-if="profileSuccess" class="success-msg">✅ Profil mis à jour avec succès.</p>
        <p v-if="profileError" class="form-error">{{ profileError }}</p>

        <div class="form-actions">
          <button type="submit" class="btn-save" :disabled="busyProfile">
            {{ busyProfile ? 'Enregistrement…' : 'Enregistrer' }}
          </button>
        </div>
      </form>
    </div>

    <!-- Paramètres -->
    <div class="form-card" v-if="activeTab === 'parametres'">
      <h2 class="card-title">⚙️ Paramètres du compte</h2>
      <p class="card-subtitle">Personnalisez votre expérience sur la plateforme.</p>
      <div class="form-body" style="margin-top: var(--space-5);">
        <div class="pref-row">
          <div class="pref-info">
            <p class="pref-label">Mode sombre</p>
            <p class="pref-desc">Adapte l'interface à un fond sombre pour réduire la fatigue oculaire.</p>
          </div>
          <button class="toggle-switch" :class="{ 'toggle-switch--on': darkModeUI }" @click="toggleDark" type="button"><span class="toggle-thumb"></span></button>
        </div>
        <div class="pref-row">
          <div class="pref-info">
            <p class="pref-label">Notifications email</p>
            <p class="pref-desc">Recevez les alertes de souscription et de sinistre par email.</p>
          </div>
          <button class="toggle-switch" :class="{ 'toggle-switch--on': emailNotifsUI }" @click="toggleEmail" type="button"><span class="toggle-thumb"></span></button>
        </div>
        <p v-if="settingsOk" class="success-msg">✅ Paramètres sauvegardés.</p>
        <div class="form-actions">
          <button type="button" class="btn-save" @click="saveSettings">Sauvegarder</button>
        </div>
      </div>
    </div>

    <!-- Changer le mot de passe -->
    <div class="form-card" v-if="activeTab === 'securite'">
      <h2 class="card-title">🔒 Sécurité</h2>
      <p class="card-subtitle">Modifiez votre mot de passe de connexion.</p>

      <form @submit.prevent="savePwd" class="form-body">
        <div class="form-group">
          <label class="form-label">Mot de passe actuel</label>
          <div class="pwd-wrap">
            <input v-model="pwd.current" :type="showCurrent ? 'text' : 'password'" class="form-input" required autocomplete="current-password" />
            <button type="button" class="eye-btn" @click="showCurrent = !showCurrent">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showCurrent" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle v-if="!showCurrent" cx="12" cy="12" r="3"/>
                <path v-if="showCurrent" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line v-if="showCurrent" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Nouveau mot de passe <span class="hint">(8 caractères min.)</span></label>
          <div class="pwd-wrap">
            <input v-model="pwd.next" :type="showNext ? 'text' : 'password'" class="form-input" required autocomplete="new-password" minlength="8" />
            <button type="button" class="eye-btn" @click="showNext = !showNext">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showNext" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle v-if="!showNext" cx="12" cy="12" r="3"/>
                <path v-if="showNext" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line v-if="showNext" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <!-- Barre de force -->
          <div class="pwd-strength" v-if="pwd.next">
            <div class="pwd-bar" :style="{ width: pwdStrengthPct + '%' }" :class="pwdStrengthCls"></div>
          </div>
          <p class="pwd-hint" v-if="pwd.next">{{ pwdStrengthLabel }}</p>
        </div>
        <div class="form-group">
          <label class="form-label">Confirmer le nouveau mot de passe</label>
          <input v-model="pwd.confirm" type="password" class="form-input" required autocomplete="new-password" />
        </div>

        <p v-if="pwdSuccess" class="success-msg">✅ Mot de passe modifié avec succès.</p>
        <p v-if="pwdError" class="form-error">{{ pwdError }}</p>

        <div class="form-actions">
          <button type="submit" class="btn-save" :disabled="busyPwd">
            {{ busyPwd ? 'Modification…' : 'Changer le mot de passe' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { gestionnaireService, type GestionnaireProfile } from '@/services/gestionnaire.service';

// ── Onglets ───────────────────────────────────────────────────────────────────
const activeTab = ref<'profil' | 'parametres' | 'securite'>('profil');

// ── Paramètres (persistés en localStorage) ───────────────────────────────────
const darkModeUI    = ref(false);
const emailNotifsUI = ref(true);
const settingsOk    = ref(false);

const toggleDark = () => {
  darkModeUI.value = !darkModeUI.value;
  document.documentElement.classList.toggle('dark', darkModeUI.value);
  try { localStorage.setItem('sim-theme', darkModeUI.value ? 'dark' : 'light'); } catch { /* ignore */ }
};
const toggleEmail = () => {
  emailNotifsUI.value = !emailNotifsUI.value;
  try { localStorage.setItem('sim-email-notifs', emailNotifsUI.value ? '1' : '0'); } catch { /* ignore */ }
};
const saveSettings = () => {
  settingsOk.value = true;
  setTimeout(() => { settingsOk.value = false; }, 2500);
};

// ── Profil ────────────────────────────────────────────────────────────────────
const profile = ref<GestionnaireProfile>({ id: '', fullName: '', email: '', role: '', createdAt: '', lastLoginAt: null });
const busyProfile  = ref(false);
const profileError = ref('');
const profileSuccess = ref(false);

const roleLabel = computed(() => {
  const map: Record<string, string> = {
    GESTIONNAIRE_SANTE:      'Gestionnaire Santé',
    GESTIONNAIRE_SINISTRES:  'Gestionnaire Sinistres',
    GESTIONNAIRE_COMMERCIAL: 'Gestionnaire Commercial',
    SUPER_ADMIN:             'Super Administrateur',
    ADMIN_COMPAGNIE:         'Administrateur',
  };
  return map[profile.value.role] ?? profile.value.role;
});

const saveProfile = async () => {
  busyProfile.value = true; profileError.value = ''; profileSuccess.value = false;
  try {
    const res: any = await gestionnaireService.updateProfile(profile.value.fullName);
    profile.value = { ...profile.value, ...res.data };
    profileSuccess.value = true;
    setTimeout(() => { profileSuccess.value = false; }, 3000);
  } catch (err: any) {
    profileError.value = err?.message ?? 'Erreur lors de la mise à jour.';
  } finally {
    busyProfile.value = false;
  }
};

// ── Mot de passe ──────────────────────────────────────────────────────────────
const pwd = ref({ current: '', next: '', confirm: '' });
const busyPwd   = ref(false);
const pwdError  = ref('');
const pwdSuccess = ref(false);
const showCurrent = ref(false);
const showNext    = ref(false);

const pwdStrengthPct = computed(() => {
  const p = pwd.value.next;
  if (!p) return 0;
  let score = 0;
  if (p.length >= 8)  score += 25;
  if (p.length >= 12) score += 25;
  if (/[A-Z]/.test(p)) score += 15;
  if (/[0-9]/.test(p)) score += 20;
  if (/[^A-Za-z0-9]/.test(p)) score += 15;
  return Math.min(score, 100);
});
const pwdStrengthCls   = computed(() => pwdStrengthPct.value < 40 ? 'bar--weak' : pwdStrengthPct.value < 70 ? 'bar--medium' : 'bar--strong');
const pwdStrengthLabel = computed(() => pwdStrengthPct.value < 40 ? 'Faible' : pwdStrengthPct.value < 70 ? 'Moyen' : 'Fort');

const savePwd = async () => {
  pwdError.value = ''; pwdSuccess.value = false;
  if (pwd.value.next !== pwd.value.confirm) { pwdError.value = 'Les mots de passe ne correspondent pas.'; return; }
  if (pwd.value.next.length < 8) { pwdError.value = 'Le nouveau mot de passe doit comporter au moins 8 caractères.'; return; }
  busyPwd.value = true;
  try {
    await gestionnaireService.changePassword(pwd.value.current, pwd.value.next);
    pwd.value = { current: '', next: '', confirm: '' };
    pwdSuccess.value = true;
    setTimeout(() => { pwdSuccess.value = false; }, 3000);
  } catch (err: any) {
    pwdError.value = err?.message ?? 'Erreur lors du changement de mot de passe.';
  } finally {
    busyPwd.value = false;
  }
};

const formatDate = (d: string | null | undefined) => {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
};

onMounted(async () => {
  try {
    const res: any = await gestionnaireService.getProfile();
    profile.value = res.data;
  } catch { /* silencieux */ }

  try {
    darkModeUI.value    = localStorage.getItem('sim-theme') === 'dark';
    emailNotifsUI.value = localStorage.getItem('sim-email-notifs') !== '0';
  } catch { /* ignore */ }

  if (window.location.hash === '#securite') activeTab.value = 'securite';
});
</script>

<style scoped>
.profil-view { display: flex; flex-direction: column; gap: var(--space-6); max-width: 700px; }

/* ── Onglets ─────────────────────────────────────────────────────────────── */
.tabs-bar {
  display: flex; gap: var(--space-2); flex-wrap: wrap;
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-2);
  box-shadow: var(--shadow-sm);
}
.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg); border: none;
  font-size: var(--text-sm); font-weight: var(--font-medium); font-family: var(--font-sans);
  cursor: pointer; color: var(--color-text-muted); background: transparent;
  transition: all var(--transition-fast); white-space: nowrap;
}
.tab-btn:hover { background: var(--color-bg); color: var(--color-text); }
.tab-btn--active {
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  color: white; font-weight: var(--font-semibold);
  box-shadow: 0 2px 8px rgba(0,75,156,0.25);
}

/* ── Préférences ─────────────────────────────────────────────────────────── */
.pref-row {
  display: flex; align-items: center; justify-content: space-between;
  gap: var(--space-4); padding: var(--space-4);
  background: var(--color-bg); border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
}
.pref-info { flex: 1; }
.pref-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 4px 0; }
.pref-desc  { font-size: var(--text-xs); color: var(--color-text-muted); margin: 0; }
.toggle-switch {
  position: relative; width: 44px; height: 24px; border: none; border-radius: 999px;
  background: #CBD5E1; cursor: pointer; padding: 0; flex-shrink: 0;
  transition: background var(--transition-fast);
}
.toggle-switch--on { background: var(--color-primary); }
.toggle-thumb {
  position: absolute; top: 3px; left: 3px; width: 18px; height: 18px;
  background: white; border-radius: 50%; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
  transition: left 200ms ease;
}
.toggle-switch--on .toggle-thumb { left: 23px; }

.form-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-6); box-shadow: var(--shadow-sm);
}

.card-header { display: flex; align-items: center; gap: var(--space-4); margin-bottom: var(--space-6); }
.avatar {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  display: flex; align-items: center; justify-content: center;
  color: white; flex-shrink: 0;
}
.card-title    { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 var(--space-1) 0; }
.card-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0; }

.form-body { display: flex; flex-direction: column; gap: var(--space-4); }
.form-group { display: flex; flex-direction: column; gap: var(--space-2); }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
@media (max-width: 600px) { .form-row { grid-template-columns: 1fr; } }

.form-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); }
.hint { font-weight: var(--font-normal); color: var(--color-text-muted); font-size: var(--text-xs); }

.form-input {
  width: 100%; padding: var(--space-3) var(--space-4);
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-family: var(--font-sans);
  color: var(--color-text); background: var(--color-bg);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  box-sizing: border-box;
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(0,75,156,0.12); }
.form-input--readonly { background: var(--color-bg); color: var(--color-text-muted); cursor: default; }

/* Password */
.pwd-wrap { position: relative; display: flex; align-items: center; }
.pwd-wrap .form-input { padding-right: 44px; }
.eye-btn {
  position: absolute; right: 12px; background: none; border: none;
  cursor: pointer; color: var(--color-text-muted); display: flex; align-items: center; padding: 0;
}

.pwd-strength { height: 4px; background: var(--color-border); border-radius: 999px; margin-top: var(--space-2); overflow: hidden; }
.pwd-bar { height: 100%; border-radius: 999px; transition: width .3s ease, background .3s ease; }
.bar--weak   { background: #EF4444; }
.bar--medium { background: #F59E0B; }
.bar--strong { background: #10B981; }
.pwd-hint { font-size: var(--text-xs); color: var(--color-text-muted); margin: 4px 0 0 0; }

.form-actions { display: flex; justify-content: flex-end; padding-top: var(--space-2); }
.btn-save {
  padding: var(--space-3) var(--space-6);
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  color: white; border: none; border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer; min-height: 44px;
  transition: opacity var(--transition-fast);
}
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

.success-msg { color: #059669; font-size: var(--text-sm); background: rgba(16,185,129,0.08); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); margin: 0; }
.form-error  { color: #ef4444; font-size: var(--text-sm); background: rgba(239,68,68,0.08); padding: var(--space-3) var(--space-4); border-radius: var(--radius-lg); border: 1px solid rgba(239,68,68,0.2); margin: 0; }
</style>
