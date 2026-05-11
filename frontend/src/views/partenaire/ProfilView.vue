<template>
  <div class="profil-view">

    <!-- Onglets -->
    <div class="tabs-bar">
      <button
        v-for="tab in tabs" :key="tab.id"
        class="tab-btn"
        :class="{ 'tab-btn--active': activeTab === tab.id }"
        @click="activeTab = tab.id"
        type="button"
      >
        <span class="tab-icon" v-html="tab.icon"></span>
        {{ tab.label }}
      </button>
    </div>

    <!-- ── Onglet : Mon profil ──────────────────────────────────────────────── -->
    <div v-if="activeTab === 'profil'" class="form-card">
      <div class="card-header">
        <div class="avatar" :style="{ background: avatarColor }">
          <span class="avatar-initials">{{ initials }}</span>
        </div>
        <div>
          <h2 class="card-title">{{ profile.companyName || 'Mon profil' }}</h2>
          <p class="card-subtitle">{{ profile.email }}</p>
          <span class="role-badge">Partenaire RelaxSanté</span>
        </div>
      </div>

      <form @submit.prevent="saveProfile" class="form-body">
        <div class="form-group">
          <label class="form-label">Nom de la société</label>
          <input :value="profile.companyName" type="text" class="form-input form-input--readonly" readonly />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Nom du contact</label>
            <input v-model="form.contactName" type="text" class="form-input" placeholder="Votre nom complet" />
          </div>
          <div class="form-group">
            <label class="form-label">Téléphone</label>
            <input v-model="form.phone" type="tel" class="form-input" placeholder="+225 XX XX XX XX XX" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Adresse email</label>
          <input :value="profile.email" type="email" class="form-input form-input--readonly" readonly />
        </div>
        <div class="form-group">
          <label class="form-label">Adresse postale</label>
          <input v-model="form.address" type="text" class="form-input" placeholder="Adresse de votre agence" />
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Membre depuis</label>
            <input :value="formatDate(profile.createdAt)" type="text" class="form-input form-input--readonly" readonly />
          </div>
          <div class="form-group">
            <label class="form-label">Dernière connexion</label>
            <input :value="formatDate(profile.lastLoginAt)" type="text" class="form-input form-input--readonly" readonly />
          </div>
        </div>

        <p v-if="profileSuccess" class="success-msg">✅ Profil mis à jour avec succès.</p>
        <p v-if="profileError"   class="form-error">{{ profileError }}</p>

        <div class="form-actions">
          <button type="submit" class="btn-save" :disabled="busyProfile">
            {{ busyProfile ? 'Enregistrement…' : 'Enregistrer les modifications' }}
          </button>
        </div>
      </form>
    </div>

    <!-- ── Onglet : Paramètres ─────────────────────────────────────────────── -->
    <div v-if="activeTab === 'parametres'" class="form-card">
      <h2 class="card-title">⚙️ Paramètres du compte</h2>
      <p class="card-subtitle">Personnalisez votre expérience sur la plateforme.</p>

      <div class="form-body">
        <!-- Langue -->
        <div class="form-group">
          <label class="form-label">Langue de l'interface</label>
          <select v-model="settings.language" class="form-input form-select">
            <option value="fr">Français</option>
            <option value="en">English</option>
          </select>
        </div>

        <!-- Fuseau horaire -->
        <div class="form-group">
          <label class="form-label">Fuseau horaire</label>
          <select v-model="settings.timezone" class="form-input form-select">
            <option value="Africa/Abidjan">Abidjan (UTC+0)</option>
            <option value="Africa/Dakar">Dakar (UTC+0)</option>
            <option value="Africa/Lagos">Lagos (UTC+1)</option>
            <option value="Europe/Paris">Paris (UTC+1/2)</option>
          </select>
        </div>

        <!-- Mode sombre -->
        <div class="pref-row">
          <div class="pref-info">
            <p class="pref-label">Mode sombre</p>
            <p class="pref-desc">Adapte l'interface à un fond sombre pour réduire la fatigue oculaire.</p>
          </div>
          <button
            class="toggle-switch"
            :class="{ 'toggle-switch--on': darkMode }"
            @click="toggleDark"
            :aria-label="darkMode ? 'Désactiver le mode sombre' : 'Activer le mode sombre'"
            type="button"
          ><span class="toggle-thumb"></span></button>
        </div>

        <!-- Notifications email -->
        <div class="pref-row">
          <div class="pref-info">
            <p class="pref-label">Notifications email</p>
            <p class="pref-desc">Recevez les alertes de souscription et de sinistre par email.</p>
          </div>
          <button
            class="toggle-switch"
            :class="{ 'toggle-switch--on': emailNotifs }"
            @click="toggleEmail"
            :aria-label="emailNotifs ? 'Désactiver' : 'Activer'"
            type="button"
          ><span class="toggle-thumb"></span></button>
        </div>

        <!-- Notifications navigateur -->
        <div class="pref-row">
          <div class="pref-info">
            <p class="pref-label">Notifications navigateur</p>
            <p class="pref-desc">Recevez des notifications push dans votre navigateur.</p>
          </div>
          <button
            class="toggle-switch"
            :class="{ 'toggle-switch--on': browserNotifs }"
            @click="toggleBrowser"
            :aria-label="browserNotifs ? 'Désactiver' : 'Activer'"
            type="button"
          ><span class="toggle-thumb"></span></button>
        </div>

        <p v-if="settingsSuccess" class="success-msg">✅ Paramètres sauvegardés.</p>

        <div class="form-actions">
          <button type="button" class="btn-save" @click="saveSettings">
            {{ busySettings ? 'Sauvegarde…' : 'Sauvegarder les paramètres' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ── Onglet : Sécurité ───────────────────────────────────────────────── -->
    <div v-if="activeTab === 'securite'" class="form-card">
      <h2 class="card-title">🔒 Sécurité & mot de passe</h2>
      <p class="card-subtitle">Modifiez votre mot de passe de connexion.</p>

      <form @submit.prevent="savePwd" class="form-body">
        <div class="form-group">
          <label class="form-label">Mot de passe actuel</label>
          <div class="pwd-wrap">
            <input v-model="pwd.current" :type="showCurrent ? 'text' : 'password'" class="form-input" required autocomplete="current-password" />
            <button type="button" class="eye-btn" @click="showCurrent = !showCurrent" :aria-label="showCurrent ? 'Masquer' : 'Afficher'">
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
            <button type="button" class="eye-btn" @click="showNext = !showNext" :aria-label="showNext ? 'Masquer' : 'Afficher'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showNext" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle v-if="!showNext" cx="12" cy="12" r="3"/>
                <path v-if="showNext" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line v-if="showNext" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
          <div class="pwd-strength" v-if="pwd.next">
            <div class="pwd-bar" :style="{ width: pwdStrengthPct + '%' }" :class="pwdStrengthCls"></div>
          </div>
          <p class="pwd-hint" v-if="pwd.next">Force : <strong>{{ pwdStrengthLabel }}</strong></p>
        </div>

        <div class="form-group">
          <label class="form-label">Confirmer le nouveau mot de passe</label>
          <input v-model="pwd.confirm" type="password" class="form-input" required autocomplete="new-password" />
        </div>

        <p v-if="pwdSuccess" class="success-msg">✅ Mot de passe modifié avec succès.</p>
        <p v-if="pwdError"   class="form-error">{{ pwdError }}</p>

        <div class="form-actions">
          <button type="submit" class="btn-save" :disabled="busyPwd">
            {{ busyPwd ? 'Modification…' : 'Changer le mot de passe' }}
          </button>
        </div>
      </form>

      <!-- Zone danger -->
      <div class="danger-zone">
        <h3 class="danger-title">⚠️ Zone de danger</h3>
        <p class="danger-desc">Ces actions sont irréversibles. Procédez avec prudence.</p>
        <div class="danger-actions">
          <button type="button" class="btn-danger" @click="showDeactivate = !showDeactivate">
            Désactiver mon compte
          </button>
        </div>
        <div v-if="showDeactivate" class="danger-confirm">
          <p>Votre compte sera suspendu et vous ne pourrez plus vous connecter. Contactez le support pour le réactiver.</p>
          <button type="button" class="btn-danger-confirm" @click="showDeactivate = false">
            Confirmer la désactivation
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { partenaireService } from '@/services/partenaire.service';

// ── Onglets ───────────────────────────────────────────────────────────────────
const activeTab = ref<'profil' | 'parametres' | 'securite'>('profil');
const tabs = [
  { id: 'profil',     label: 'Mon profil',             icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
  { id: 'parametres', label: 'Paramètres',              icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' },
  { id: 'securite',   label: 'Sécurité & mot de passe', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' },
] as const;

// ── Profil ────────────────────────────────────────────────────────────────────
const profile = ref<any>({ companyName: '', contactName: '', email: '', phone: '', address: '', createdAt: '', lastLoginAt: null });
const form = ref({ contactName: '', phone: '', address: '' });
const busyProfile   = ref(false);
const profileError  = ref('');
const profileSuccess = ref(false);

// Avatar
const initials = computed(() => {
  const name = profile.value.companyName || profile.value.contactName || '';
  const parts = name.trim().split(/\s+/);
  if (!parts[0]) return '?';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});
const avatarColor = computed(() => {
  const palettes = [
    'linear-gradient(135deg,#3B82F6 0%,#1D4ED8 100%)',
    'linear-gradient(135deg,#8B5CF6 0%,#6D28D9 100%)',
    'linear-gradient(135deg,#10B981 0%,#047857 100%)',
    'linear-gradient(135deg,#F59E0B 0%,#D97706 100%)',
    'linear-gradient(135deg,#06B6D4 0%,#0E7490 100%)',
  ];
  const name = profile.value.companyName || '';
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palettes[Math.abs(hash) % palettes.length];
});

const saveProfile = async () => {
  busyProfile.value = true; profileError.value = ''; profileSuccess.value = false;
  try {
    const res: any = await (partenaireService as any).updateProfile(form.value);
    profile.value = { ...profile.value, ...res.data };
    profileSuccess.value = true;
    setTimeout(() => { profileSuccess.value = false; }, 3000);
  } catch (err: any) {
    profileError.value = err?.message ?? 'Erreur lors de la mise à jour.';
  } finally {
    busyProfile.value = false;
  }
};

// ── Paramètres ────────────────────────────────────────────────────────────────
const darkMode      = ref(false);
const emailNotifs   = ref(true);
const browserNotifs = ref(false);
const busySettings  = ref(false);
const settingsSuccess = ref(false);
const settings = ref({ language: 'fr', timezone: 'Africa/Abidjan' });

const toggleDark = () => {
  darkMode.value = !darkMode.value;
  document.documentElement.classList.toggle('dark', darkMode.value);
  try { localStorage.setItem('sim-theme', darkMode.value ? 'dark' : 'light'); } catch { /* ignore */ }
};
const toggleEmail = () => {
  emailNotifs.value = !emailNotifs.value;
  try { localStorage.setItem('sim-email-notifs', emailNotifs.value ? '1' : '0'); } catch { /* ignore */ }
};
const toggleBrowser = () => {
  browserNotifs.value = !browserNotifs.value;
  if (browserNotifs.value && 'Notification' in window) Notification.requestPermission();
  try { localStorage.setItem('sim-browser-notifs', browserNotifs.value ? '1' : '0'); } catch { /* ignore */ }
};
const saveSettings = () => {
  try {
    localStorage.setItem('sim-language', settings.value.language);
    localStorage.setItem('sim-timezone', settings.value.timezone);
  } catch { /* ignore */ }
  settingsSuccess.value = true;
  setTimeout(() => { settingsSuccess.value = false; }, 2500);
};

// ── Sécurité ──────────────────────────────────────────────────────────────────
const pwd = ref({ current: '', next: '', confirm: '' });
const busyPwd    = ref(false);
const pwdError   = ref('');
const pwdSuccess = ref(false);
const showCurrent    = ref(false);
const showNext       = ref(false);
const showDeactivate = ref(false);

const pwdStrengthPct = computed(() => {
  const p = pwd.value.next; if (!p) return 0;
  let s = 0;
  if (p.length >= 8)           s += 25;
  if (p.length >= 12)          s += 25;
  if (/[A-Z]/.test(p))        s += 15;
  if (/[0-9]/.test(p))        s += 20;
  if (/[^A-Za-z0-9]/.test(p)) s += 15;
  return Math.min(s, 100);
});
const pwdStrengthCls   = computed(() => pwdStrengthPct.value < 40 ? 'bar--weak' : pwdStrengthPct.value < 70 ? 'bar--medium' : 'bar--strong');
const pwdStrengthLabel = computed(() => pwdStrengthPct.value < 40 ? 'Faible' : pwdStrengthPct.value < 70 ? 'Moyen' : 'Fort');

const savePwd = async () => {
  pwdError.value = ''; pwdSuccess.value = false;
  if (pwd.value.next !== pwd.value.confirm) { pwdError.value = 'Les mots de passe ne correspondent pas.'; return; }
  if (pwd.value.next.length < 8)            { pwdError.value = 'Au moins 8 caractères requis.'; return; }
  busyPwd.value = true;
  try {
    await (partenaireService as any).changePassword(pwd.value.current, pwd.value.next);
    pwd.value = { current: '', next: '', confirm: '' };
    pwdSuccess.value = true;
    setTimeout(() => { pwdSuccess.value = false; }, 3000);
  } catch (err: any) {
    pwdError.value = err?.message ?? 'Erreur lors du changement de mot de passe.';
  } finally {
    busyPwd.value = false;
  }
};

// ── Utilitaires ───────────────────────────────────────────────────────────────
const formatDate = (d: string | null | undefined) => {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
};

onMounted(async () => {
  // Charger le profil
  try {
    const res: any = await (partenaireService as any).getProfile();
    profile.value = res.data;
    form.value = {
      contactName: res.data.contactName || '',
      phone:       res.data.phone       || '',
      address:     res.data.address     || '',
    };
  } catch { /* silencieux */ }

  // Restaurer les préférences localStorage
  try {
    darkMode.value      = localStorage.getItem('sim-theme') === 'dark';
    emailNotifs.value   = localStorage.getItem('sim-email-notifs') !== '0';
    browserNotifs.value = localStorage.getItem('sim-browser-notifs') === '1';
    settings.value.language = localStorage.getItem('sim-language') || 'fr';
    settings.value.timezone = localStorage.getItem('sim-timezone') || 'Africa/Abidjan';
  } catch { /* ignore */ }

  // Ouvrir l'onglet sécurité si ancre dans l'URL
  if (window.location.hash === '#securite') activeTab.value = 'securite';
});
</script>

<style scoped>
.profil-view { display: flex; flex-direction: column; gap: var(--space-6); max-width: 760px; }

/* ── Onglets ─────────────────────────────────────────────────────────────── */
.tabs-bar {
  display: flex; gap: var(--space-2);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  padding: var(--space-2);
  box-shadow: var(--shadow-sm);
}
.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-lg); border: none;
  font-size: var(--text-sm); font-weight: var(--font-medium);
  font-family: var(--font-sans); cursor: pointer;
  color: var(--color-text-muted); background: transparent;
  transition: all var(--transition-fast); white-space: nowrap;
}
.tab-btn:hover { background: var(--color-bg); color: var(--color-text); }
.tab-btn--active {
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  color: white; font-weight: var(--font-semibold);
  box-shadow: 0 2px 8px rgba(0,75,156,0.25);
}
.tab-icon { display: flex; align-items: center; }

/* ── Card ────────────────────────────────────────────────────────────────── */
.form-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-xl); padding: var(--space-6); box-shadow: var(--shadow-sm);
}
.card-header { display: flex; align-items: center; gap: var(--space-4); margin-bottom: var(--space-6); }
.avatar {
  width: 72px; height: 72px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.avatar-initials { color: white; font-size: 1.5rem; font-weight: var(--font-bold); letter-spacing: 0.02em; }
.card-title    { font-size: var(--text-lg); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 4px 0; }
.card-subtitle { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0 0 8px 0; }
.role-badge {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 10px; font-weight: var(--font-bold); color: var(--color-primary);
  background: var(--color-primary-light); padding: 2px 10px;
  border-radius: 999px; text-transform: uppercase; letter-spacing: 0.05em;
}

/* ── Form ────────────────────────────────────────────────────────────────── */
.form-body  { display: flex; flex-direction: column; gap: var(--space-4); }
.form-group { display: flex; flex-direction: column; gap: var(--space-2); }
.form-row   { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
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
.form-input--readonly { color: var(--color-text-muted); cursor: default; }
.form-select { appearance: auto; }

/* ── Password ────────────────────────────────────────────────────────────── */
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
  position: relative; width: 44px; height: 24px;
  border: none; border-radius: 999px;
  background: #CBD5E1; cursor: pointer; padding: 0; flex-shrink: 0;
  transition: background var(--transition-fast);
}
.toggle-switch--on { background: var(--color-primary); }
.toggle-thumb {
  position: absolute; top: 3px; left: 3px;
  width: 18px; height: 18px; background: white; border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2); transition: left 200ms ease;
}
.toggle-switch--on .toggle-thumb { left: 23px; }
.toggle-switch:focus { outline: none; box-shadow: 0 0 0 3px rgba(0,75,156,0.25); }

/* ── Zone danger ─────────────────────────────────────────────────────────── */
.danger-zone {
  margin-top: var(--space-8); padding: var(--space-5);
  border: 1px solid rgba(239,68,68,0.3); border-radius: var(--radius-lg);
  background: rgba(239,68,68,0.04);
}
.danger-title { font-size: var(--text-base); font-weight: var(--font-bold); color: #B91C1C; margin: 0 0 var(--space-2) 0; }
.danger-desc  { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0 0 var(--space-4) 0; }
.danger-actions { display: flex; gap: var(--space-3); }
.btn-danger {
  padding: var(--space-2) var(--space-5);
  border: 1.5px solid #EF4444; color: #EF4444; background: transparent;
  border-radius: var(--radius-lg); font-size: var(--text-sm); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer;
  transition: all var(--transition-fast);
}
.btn-danger:hover { background: rgba(239,68,68,0.08); }
.danger-confirm {
  margin-top: var(--space-4); padding: var(--space-4);
  background: rgba(239,68,68,0.06); border-radius: var(--radius-md);
}
.danger-confirm p { font-size: var(--text-sm); color: var(--color-text-muted); margin: 0 0 var(--space-3) 0; }
.btn-danger-confirm {
  padding: var(--space-2) var(--space-4);
  background: #EF4444; color: white; border: none;
  border-radius: var(--radius-md); font-size: var(--text-sm); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer;
}

/* ── Actions ─────────────────────────────────────────────────────────────── */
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
