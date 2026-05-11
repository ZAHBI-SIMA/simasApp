<template>
  <div class="profil-view">

    <!-- Onglets -->
    <div class="tabs-bar">
      <button
        v-for="tab in tabs" :key="tab.id"
        class="tab-btn"
        :class="{ 'tab-btn--active': activeTab === tab.id }"
        @click="switchTab(tab.id)"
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
          <h2 class="card-title">{{ profile.fullName || 'Administrateur' }}</h2>
          <p class="card-subtitle">{{ profile.email }}</p>
          <span class="role-badge">{{ roleLabel }}</span>
        </div>
      </div>

      <form @submit.prevent="saveProfile" class="form-body">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Nom complet</label>
            <input v-model="form.fullName" type="text" class="form-input" placeholder="Votre nom complet" />
          </div>
          <div class="form-group">
            <label class="form-label">Adresse email</label>
            <input :value="profile.email" type="email" class="form-input form-input--readonly" readonly />
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Rôle</label>
            <input :value="roleLabel" type="text" class="form-input form-input--readonly" readonly />
          </div>
          <div class="form-group">
            <label class="form-label">Statut du compte</label>
            <input :value="profile.isActive ? 'Actif' : 'Inactif'" type="text" class="form-input form-input--readonly" readonly />
          </div>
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
      <h2 class="card-title">Paramètres du compte</h2>
      <p class="card-subtitle" style="margin-bottom: var(--space-6);">Personnalisez votre expérience sur la plateforme.</p>

      <!-- Mode sombre -->
      <div class="pref-item">
        <div class="pref-info">
          <span class="pref-icon">🌙</span>
          <div>
            <p class="pref-label">Mode sombre</p>
            <p class="pref-desc">Bascule l'interface en thème sombre</p>
          </div>
        </div>
        <button
          class="toggle-switch"
          :class="{ 'toggle-switch--on': darkModeUI }"
          @click="toggleDark"
          :aria-label="darkModeUI ? 'Désactiver le mode sombre' : 'Activer le mode sombre'"
          type="button"
        ><span class="toggle-thumb"></span></button>
      </div>

      <!-- Notifications email -->
      <div class="pref-item">
        <div class="pref-info">
          <span class="pref-icon">📧</span>
          <div>
            <p class="pref-label">Notifications email</p>
            <p class="pref-desc">Recevoir les alertes par e-mail</p>
          </div>
        </div>
        <button
          class="toggle-switch"
          :class="{ 'toggle-switch--on': emailNotifsUI }"
          @click="emailNotifsUI = !emailNotifsUI; savePrefs()"
          type="button"
        ><span class="toggle-thumb"></span></button>
      </div>

      <!-- Langue -->
      <div class="pref-item">
        <div class="pref-info">
          <span class="pref-icon">🌍</span>
          <div>
            <p class="pref-label">Langue</p>
            <p class="pref-desc">Langue de l'interface</p>
          </div>
        </div>
        <select v-model="langUI" class="pref-select" @change="savePrefs">
          <option value="fr">Français</option>
          <option value="en">English</option>
        </select>
      </div>

      <!-- Fuseau horaire -->
      <div class="pref-item">
        <div class="pref-info">
          <span class="pref-icon">🕐</span>
          <div>
            <p class="pref-label">Fuseau horaire</p>
            <p class="pref-desc">Pour l'affichage des dates et heures</p>
          </div>
        </div>
        <select v-model="tzUI" class="pref-select" @change="savePrefs">
          <option value="Africa/Abidjan">Abidjan (UTC+0)</option>
          <option value="Europe/Paris">Paris (UTC+1/2)</option>
          <option value="UTC">UTC</option>
        </select>
      </div>

      <p v-if="prefsSaved" class="success-msg" style="margin-top: var(--space-4);">✅ Préférences enregistrées.</p>
    </div>

    <!-- ── Onglet : Sécurité & mot de passe ───────────────────────────────── -->
    <div v-if="activeTab === 'securite'" class="form-card">
      <h2 class="card-title">Sécurité &amp; mot de passe</h2>
      <p class="card-subtitle">Changez votre mot de passe pour sécuriser votre compte administrateur.</p>

      <form @submit.prevent="changePassword" class="form-body" style="margin-top: var(--space-6);">
        <div class="form-group">
          <label class="form-label">Mot de passe actuel</label>
          <div class="input-eye-wrapper">
            <input
              v-model="pwForm.current"
              :type="showPw.current ? 'text' : 'password'"
              class="form-input"
              placeholder="••••••••"
              autocomplete="current-password"
            />
            <button type="button" class="eye-btn" @click="showPw.current = !showPw.current" :aria-label="showPw.current ? 'Masquer' : 'Afficher'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showPw.current" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle v-if="!showPw.current" cx="12" cy="12" r="3"/>
                <path v-if="showPw.current" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line v-if="showPw.current" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Nouveau mot de passe</label>
          <div class="input-eye-wrapper">
            <input
              v-model="pwForm.next"
              :type="showPw.next ? 'text' : 'password'"
              class="form-input"
              placeholder="Minimum 8 caractères"
              autocomplete="new-password"
            />
            <button type="button" class="eye-btn" @click="showPw.next = !showPw.next" :aria-label="showPw.next ? 'Masquer' : 'Afficher'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showPw.next" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle v-if="!showPw.next" cx="12" cy="12" r="3"/>
                <path v-if="showPw.next" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line v-if="showPw.next" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Confirmer le nouveau mot de passe</label>
          <div class="input-eye-wrapper">
            <input
              v-model="pwForm.confirm"
              :type="showPw.confirm ? 'text' : 'password'"
              class="form-input"
              placeholder="Répétez le nouveau mot de passe"
              autocomplete="new-password"
            />
            <button type="button" class="eye-btn" @click="showPw.confirm = !showPw.confirm" :aria-label="showPw.confirm ? 'Masquer' : 'Afficher'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showPw.confirm" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle v-if="!showPw.confirm" cx="12" cy="12" r="3"/>
                <path v-if="showPw.confirm" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line v-if="showPw.confirm" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Indicateur de force du mot de passe -->
        <div v-if="pwForm.next" class="pw-strength">
          <div class="pw-strength-bar">
            <div
              class="pw-strength-fill"
              :class="`pw-strength-fill--${pwStrength.level}`"
              :style="{ width: pwStrength.pct + '%' }"
            ></div>
          </div>
          <span class="pw-strength-label" :class="`pw-strength-label--${pwStrength.level}`">
            {{ pwStrength.label }}
          </span>
        </div>

        <p v-if="pwSuccess" class="success-msg">✅ Mot de passe modifié avec succès.</p>
        <p v-if="pwError"   class="form-error">{{ pwError }}</p>

        <div class="form-actions">
          <button type="submit" class="btn-save" :disabled="busyPw">
            {{ busyPw ? 'Modification…' : 'Changer le mot de passe' }}
          </button>
        </div>
      </form>

      <!-- Section sessions actives (informative) -->
      <div class="security-info">
        <h3 class="security-info-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          Informations de sécurité
        </h3>
        <ul class="security-info-list">
          <li>Le mot de passe doit contenir au minimum 8 caractères.</li>
          <li>Utilisez un mélange de lettres, chiffres et caractères spéciaux.</li>
          <li>Ne réutilisez pas un mot de passe déjà utilisé sur d'autres services.</li>
          <li>En cas de doute sur la sécurité de votre compte, changez votre mot de passe immédiatement.</li>
        </ul>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// ── Onglets ──────────────────────────────────────────────────────────────────
type TabId = 'profil' | 'parametres' | 'securite';
const activeTab = ref<TabId>('profil');

const tabs = [
  { id: 'profil'     as TabId, label: 'Mon profil',              icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
  { id: 'parametres' as TabId, label: 'Paramètres du compte',    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06A1.65 1.65 0 0 0 15 19.4a1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' },
  { id: 'securite'   as TabId, label: 'Sécurité & mot de passe', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' },
];

const switchTab = (id: TabId) => {
  activeTab.value = id;
  router.replace({ query: id === 'profil' ? {} : { tab: id } });
};

// ── Traduction des rôles ──────────────────────────────────────────────────────
const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN:              'Super administrateur',
  ADMIN_COMPAGNIE:          'Administrateur compagnie',
  GESTIONNAIRE_SINISTRES:   'Gestionnaire sinistres',
  GESTIONNAIRE_COMMERCIAL:  'Gestionnaire commercial',
};

// ── Profil ────────────────────────────────────────────────────────────────────
interface AdminProfile {
  id: string;
  email: string;
  fullName: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

const profile = ref<AdminProfile>({
  id: '', email: '', fullName: null, role: '',
  isActive: true, lastLoginAt: null, createdAt: '',
});

const form = ref({ fullName: '' });
const busyProfile   = ref(false);
const profileSuccess = ref(false);
const profileError   = ref('');

const fetchProfile = async () => {
  try {
    const res: any = await api.get('/admin/profil');
    profile.value = res.data;
    form.value.fullName = res.data.fullName || '';
  } catch (e: any) {
    profileError.value = e.response?.data?.message || 'Erreur lors du chargement du profil';
  }
};

const saveProfile = async () => {
  busyProfile.value = true;
  profileSuccess.value = false;
  profileError.value = '';
  try {
    const res: any = await api.patch('/admin/profil', { fullName: form.value.fullName });
    profile.value = { ...profile.value, ...res.data };
    // Mettre à jour le store auth pour que le menu profil reflète le nouveau nom immédiatement
    if (authStore.adminUser) {
      (authStore.adminUser as any).fullName = res.data.fullName;
    }
    profileSuccess.value = true;
    setTimeout(() => { profileSuccess.value = false; }, 3000);
  } catch (e: any) {
    profileError.value = e.response?.data?.message || 'Erreur lors de la sauvegarde';
  } finally {
    busyProfile.value = false;
  }
};

// ── Computed depuis le profil ─────────────────────────────────────────────────
const roleLabel = computed(() => ROLE_LABELS[profile.value.role] || profile.value.role || '—');

const initials = computed(() => {
  const name = (profile.value.fullName || profile.value.email || '').trim();
  if (!name) return 'A';
  const parts = name.split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

const avatarColor = computed(() => {
  const palettes = [
    'linear-gradient(135deg, #004B9C 0%, #1D4ED8 100%)',
    'linear-gradient(135deg, #8B5CF6 0%, #6D28D9 100%)',
    'linear-gradient(135deg, #10B981 0%, #047857 100%)',
    'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    'linear-gradient(135deg, #06B6D4 0%, #0E7490 100%)',
  ];
  const name = profile.value.fullName || profile.value.email || 'A';
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return palettes[Math.abs(hash) % palettes.length];
});

const formatDate = (d: string | null | undefined) => {
  if (!d) return '—';
  const date = new Date(d);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
};

// ── Préférences ────────────────────────────────────────────────────────────────
const darkModeUI    = ref(false);
const emailNotifsUI = ref(true);
const langUI        = ref('fr');
const tzUI          = ref('Africa/Abidjan');
const prefsSaved    = ref(false);

const toggleDark = () => {
  darkModeUI.value = !darkModeUI.value;
  document.documentElement.classList.toggle('dark', darkModeUI.value);
  savePrefs();
};

const savePrefs = () => {
  try {
    localStorage.setItem('sim-theme',        darkModeUI.value ? 'dark' : 'light');
    localStorage.setItem('sim-email-notifs', emailNotifsUI.value ? '1' : '0');
    localStorage.setItem('sim-language',     langUI.value);
    localStorage.setItem('sim-timezone',     tzUI.value);
    prefsSaved.value = true;
    setTimeout(() => { prefsSaved.value = false; }, 2000);
  } catch { /* ignore */ }
};

// ── Sécurité ──────────────────────────────────────────────────────────────────
const pwForm    = ref({ current: '', next: '', confirm: '' });
const showPw    = ref({ current: false, next: false, confirm: false });
const busyPw    = ref(false);
const pwSuccess = ref(false);
const pwError   = ref('');

// Indicateur de force du mot de passe
const pwStrength = computed(() => {
  const pw = pwForm.value.next;
  if (!pw) return { level: 'none', pct: 0, label: '' };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { level: 'weak',   pct: 25,  label: 'Faible' };
  if (score <= 2) return { level: 'fair',   pct: 50,  label: 'Moyen' };
  if (score <= 3) return { level: 'good',   pct: 75,  label: 'Bon' };
  return              { level: 'strong', pct: 100, label: 'Fort' };
});

const changePassword = async () => {
  pwError.value = '';
  if (!pwForm.value.current) {
    pwError.value = 'Veuillez saisir votre mot de passe actuel.';
    return;
  }
  if (pwForm.value.next !== pwForm.value.confirm) {
    pwError.value = 'Les nouveaux mots de passe ne correspondent pas.';
    return;
  }
  if (pwForm.value.next.length < 8) {
    pwError.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    return;
  }
  busyPw.value = true;
  try {
    await api.post('/admin/profil/change-password', {
      currentPassword: pwForm.value.current,
      newPassword:     pwForm.value.next,
    });
    pwSuccess.value = true;
    pwForm.value = { current: '', next: '', confirm: '' };
    setTimeout(() => { pwSuccess.value = false; }, 4000);
  } catch (e: any) {
    pwError.value = e.response?.data?.message || 'Erreur lors du changement de mot de passe';
  } finally {
    busyPw.value = false;
  }
};

// ── Initialisation ────────────────────────────────────────────────────────────
onMounted(() => {
  fetchProfile();

  // Onglet depuis le query param ?tab=
  const tabParam = route.query.tab as string;
  if (tabParam === 'parametres' || tabParam === 'securite') {
    activeTab.value = tabParam as TabId;
  }

  // Préférences localStorage
  try {
    darkModeUI.value    = localStorage.getItem('sim-theme') === 'dark';
    const notifs        = localStorage.getItem('sim-email-notifs');
    emailNotifsUI.value = notifs === null ? true : notifs === '1';
    langUI.value        = localStorage.getItem('sim-language') || 'fr';
    tzUI.value          = localStorage.getItem('sim-timezone') || 'Africa/Abidjan';
    document.documentElement.classList.toggle('dark', darkModeUI.value);
  } catch { /* ignore */ }
});

// Réagir aux changements du query param (ex: navigation depuis UserProfileMenu)
watch(() => route.query.tab, (tab) => {
  if (tab === 'parametres' || tab === 'securite') {
    activeTab.value = tab as TabId;
  } else {
    activeTab.value = 'profil';
  }
});
</script>

<style scoped>
.profil-view { max-width: 780px; display: flex; flex-direction: column; gap: var(--space-6); }

/* ── Onglets ── */
.tabs-bar {
  display: flex; gap: var(--space-2); background: var(--color-surface);
  border: 1px solid var(--color-border); border-radius: var(--radius-xl);
  padding: var(--space-1); width: fit-content;
}
.tab-btn {
  display: flex; align-items: center; gap: var(--space-2);
  padding: var(--space-2) var(--space-4); border-radius: var(--radius-lg);
  border: none; background: transparent; cursor: pointer;
  font-size: var(--text-sm); font-weight: var(--font-medium); color: var(--color-text-secondary);
  transition: all var(--transition-fast); white-space: nowrap; font-family: inherit;
}
.tab-btn:hover { background: var(--color-bg); color: var(--color-text); }
.tab-btn--active { background: var(--color-primary); color: white; font-weight: var(--font-semibold); }
.tab-icon { display: flex; align-items: center; }

/* ── Carte ── */
.form-card {
  background: var(--color-surface); border: 1px solid var(--color-border);
  border-radius: var(--radius-2xl); padding: var(--space-8);
  box-shadow: var(--shadow-sm);
}

/* ── Header profil ── */
.card-header {
  display: flex; align-items: center; gap: var(--space-4);
  padding-bottom: var(--space-6); border-bottom: 1px solid var(--color-border); margin-bottom: var(--space-6);
}
.avatar {
  width: 72px; height: 72px; border-radius: 50%; display: flex;
  align-items: center; justify-content: center; flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}
.avatar-initials { font-size: 24px; font-weight: var(--font-bold); color: white; letter-spacing: 0.02em; }
.card-title { font-size: var(--text-xl); font-weight: var(--font-bold); color: var(--color-text); margin: 0 0 2px 0; }
.card-subtitle { font-size: var(--text-sm); color: var(--color-text-secondary); margin: 0 0 var(--space-2) 0; }
.role-badge {
  display: inline-flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: var(--font-bold); color: var(--color-primary);
  background: rgba(0,75,156,0.1); padding: 3px 10px; border-radius: var(--radius-full);
}

/* ── Formulaire ── */
.form-body { display: flex; flex-direction: column; gap: var(--space-5); }
.form-group { display: flex; flex-direction: column; gap: var(--space-1); }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-4); }
.form-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text-secondary); }
.form-input {
  width: 100%; padding: var(--space-3) var(--space-4);
  border: 1.5px solid var(--color-border); border-radius: var(--radius-lg);
  font-size: var(--text-sm); color: var(--color-text);
  background: var(--color-bg); transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  box-sizing: border-box; font-family: inherit;
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px rgba(0,75,156,0.12); }
.form-input--readonly { background: var(--color-bg); color: var(--color-text-secondary); cursor: default; }

.form-actions { display: flex; justify-content: flex-end; padding-top: var(--space-2); }
.btn-save {
  padding: var(--space-3) var(--space-6); background: var(--color-primary);
  color: white; border: none; border-radius: var(--radius-lg);
  font-size: var(--text-sm); font-weight: var(--font-semibold); cursor: pointer;
  transition: background var(--transition-fast); font-family: inherit;
}
.btn-save:hover:not(:disabled) { background: var(--color-primary-hover); }
.btn-save:disabled { opacity: 0.6; cursor: not-allowed; }

.success-msg { color: #16a34a; font-size: var(--text-sm); font-weight: var(--font-medium); margin: 0; }
.form-error  { color: #DC2626; font-size: var(--text-sm); margin: 0; }

/* ── Préférences ── */
.pref-item {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-4) 0; border-bottom: 1px solid var(--color-border);
}
.pref-item:last-of-type { border-bottom: none; }
.pref-info { display: flex; align-items: center; gap: var(--space-3); }
.pref-icon { font-size: 20px; }
.pref-label { font-size: var(--text-sm); font-weight: var(--font-semibold); color: var(--color-text); margin: 0 0 2px 0; }
.pref-desc { font-size: var(--text-xs); color: var(--color-text-secondary); margin: 0; }
.pref-select {
  padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border);
  border-radius: var(--radius-md); font-size: var(--text-sm); color: var(--color-text);
  background: var(--color-bg); cursor: pointer; font-family: inherit;
}

/* ── Toggle ── */
.toggle-switch {
  position: relative; width: 44px; height: 24px; border: none;
  border-radius: 999px; background: #CBD5E1; cursor: pointer; padding: 0;
  flex-shrink: 0; transition: background var(--transition-fast);
}
.toggle-switch--on { background: var(--color-primary); }
.toggle-thumb {
  position: absolute; top: 3px; left: 3px;
  width: 18px; height: 18px; background: white; border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0,0,0,0.2); transition: left 200ms ease;
}
.toggle-switch--on .toggle-thumb { left: 23px; }

/* ── Œil mot de passe ── */
.input-eye-wrapper { position: relative; }
.input-eye-wrapper .form-input { padding-right: 44px; }
.eye-btn {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  background: none; border: none; cursor: pointer;
  color: var(--color-text-secondary); display: flex; align-items: center; padding: 0;
}
.eye-btn:hover { color: var(--color-primary); }

/* ── Force du mot de passe ── */
.pw-strength {
  display: flex; align-items: center; gap: var(--space-3);
}
.pw-strength-bar {
  flex: 1; height: 4px; background: var(--color-border); border-radius: 2px; overflow: hidden;
}
.pw-strength-fill {
  height: 100%; border-radius: 2px; transition: width 300ms ease, background 300ms ease;
}
.pw-strength-fill--weak   { background: #EF4444; }
.pw-strength-fill--fair   { background: #F59E0B; }
.pw-strength-fill--good   { background: #3B82F6; }
.pw-strength-fill--strong { background: #10B981; }
.pw-strength-label { font-size: var(--text-xs); font-weight: var(--font-semibold); white-space: nowrap; }
.pw-strength-label--weak   { color: #EF4444; }
.pw-strength-label--fair   { color: #F59E0B; }
.pw-strength-label--good   { color: #3B82F6; }
.pw-strength-label--strong { color: #10B981; }

/* ── Infos sécurité ── */
.security-info {
  margin-top: var(--space-8); padding: var(--space-4);
  background: rgba(0,75,156,0.05); border: 1px solid rgba(0,75,156,0.15);
  border-radius: var(--radius-lg);
}
.security-info-title {
  display: flex; align-items: center; gap: var(--space-2);
  font-size: var(--text-sm); font-weight: var(--font-semibold);
  color: var(--color-primary); margin: 0 0 var(--space-3) 0;
}
.security-info-list {
  margin: 0; padding-left: var(--space-5);
  display: flex; flex-direction: column; gap: var(--space-1);
}
.security-info-list li {
  font-size: var(--text-xs); color: var(--color-text-secondary); line-height: 1.5;
}

@media (max-width: 640px) {
  .form-row { grid-template-columns: 1fr; }
  .tabs-bar { flex-wrap: wrap; }
  .form-card { padding: var(--space-5); }
}
</style>
