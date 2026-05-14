<template>
  <div class="profile-page">

    <!-- ── En-tête ──────────────────────────────────────────────────────── -->
    <div class="profile-header">
      <div class="profile-avatar" :style="{ background: avatarColor }">{{ initials }}</div>
      <div class="profile-header-info">
        <h1 class="profile-name">{{ profile?.fullName }}</h1>
        <p class="profile-meta">
          <span class="profile-badge">Client depuis {{ memberSince }}</span>
          <span v-if="profile?.mustChangePassword" class="profile-badge profile-badge--warn">
            Mot de passe provisoire
          </span>
        </p>
        <p class="profile-username">@{{ profile?.username }}</p>
      </div>
    </div>

    <!-- ── Chargement / Erreur ───────────────────────────────────────────── -->
    <div v-if="loading" class="profile-loading">
      <div class="spinner"></div>
      <span>Chargement du profil…</span>
    </div>

    <div v-else-if="loadError" class="profile-error">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      {{ loadError }}
    </div>

    <template v-else-if="profile">

      <!-- ── Bannière mot de passe provisoire ─────────────────────────────── -->
      <div v-if="profile.mustChangePassword" class="pwd-warn-banner">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        Vous utilisez un mot de passe provisoire. Veuillez le modifier dès que possible.
      </div>

      <!-- ── Grille principale ─────────────────────────────────────────────── -->
      <div class="profile-grid">

        <!-- ── Informations personnelles ────────────────────────────────── -->
        <section class="profile-card">
          <h2 class="card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            Informations personnelles
          </h2>

          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Nom complet</span>
              <span class="info-value">{{ profile.fullName }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Téléphone</span>
              <span class="info-value">{{ profile.phone }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">N° CNI</span>
              <span class="info-value font-mono">{{ profile.cniNumber }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Activité</span>
              <span class="info-value">{{ profile.activityType }}</span>
            </div>
            <div class="info-item info-item--full">
              <span class="info-label">Identifiant</span>
              <span class="info-value font-mono">{{ profile.username }}</span>
            </div>
          </div>

          <div class="info-note">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Ces informations sont verrouillées. Contactez-nous pour les modifier.
          </div>
        </section>

        <!-- ── Adresse e-mail ────────────────────────────────────────────── -->
        <section class="profile-card">
          <h2 class="card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            Adresse e-mail
          </h2>

          <p class="card-desc">Utilisée pour vos confirmations et rappels importants.</p>

          <form @submit.prevent="saveEmail" class="profile-form">
            <div class="form-row">
              <input
                v-model="emailForm.email"
                type="email"
                class="form-input"
                placeholder="votre@email.com"
                autocomplete="email"
              />
              <button type="submit" class="btn-primary" :disabled="savingEmail">
                {{ savingEmail ? 'Enregistrement…' : 'Enregistrer' }}
              </button>
            </div>
            <p v-if="emailSuccess" class="form-success">{{ emailSuccess }}</p>
            <p v-if="emailError"   class="form-error">{{ emailError }}</p>
          </form>
        </section>

        <!-- ── Notifications ─────────────────────────────────────────────── -->
        <section class="profile-card">
          <h2 class="card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
            Préférences de notification
          </h2>

          <p class="card-desc">Choisissez comment vous souhaitez être alerté.</p>

          <div class="notif-list">
            <label class="notif-item">
              <div class="notif-icon notif-icon--sms">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <div class="notif-label">
                <span class="notif-name">SMS</span>
                <span class="notif-desc">Alertes par message texte</span>
              </div>
              <div class="toggle" :class="{ 'toggle--on': notifForm.notifSms }" @click="notifForm.notifSms = !notifForm.notifSms"></div>
            </label>

            <label class="notif-item">
              <div class="notif-icon notif-icon--whatsapp">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              </div>
              <div class="notif-label">
                <span class="notif-name">WhatsApp</span>
                <span class="notif-desc">Messages sur WhatsApp</span>
              </div>
              <div class="toggle" :class="{ 'toggle--on': notifForm.notifWhatsapp }" @click="notifForm.notifWhatsapp = !notifForm.notifWhatsapp"></div>
            </label>

            <label class="notif-item">
              <div class="notif-icon notif-icon--email">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              </div>
              <div class="notif-label">
                <span class="notif-name">E-mail</span>
                <span class="notif-desc">Notifications par e-mail</span>
              </div>
              <div class="toggle" :class="{ 'toggle--on': notifForm.notifEmail }" @click="notifForm.notifEmail = !notifForm.notifEmail"></div>
            </label>
          </div>

          <button class="btn-primary" @click="saveNotifs" :disabled="savingNotifs" style="margin-top: var(--space-4);">
            {{ savingNotifs ? 'Enregistrement…' : 'Sauvegarder mes préférences' }}
          </button>
          <p v-if="notifSuccess" class="form-success">{{ notifSuccess }}</p>
          <p v-if="notifError"   class="form-error">{{ notifError }}</p>
        </section>

        <!-- ── Changer le mot de passe ───────────────────────────────────── -->
        <section class="profile-card">
          <h2 class="card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Changer le mot de passe
          </h2>

          <p class="card-desc">Minimum 8 caractères.</p>

          <form @submit.prevent="savePwd" class="profile-form profile-form--col">
            <div class="field-wrap">
              <label class="field-label">Mot de passe actuel</label>
              <div class="pwd-wrap">
                <input
                  v-model="pwdForm.current"
                  :type="showCurrent ? 'text' : 'password'"
                  class="form-input"
                  placeholder="••••••••"
                  autocomplete="current-password"
                />
                <button type="button" class="eye-btn" @click="showCurrent = !showCurrent" aria-label="Afficher/Masquer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                    <template v-if="!showCurrent">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </template>
                    <template v-else>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </template>
                  </svg>
                </button>
              </div>
            </div>

            <div class="field-wrap">
              <label class="field-label">Nouveau mot de passe</label>
              <div class="pwd-wrap">
                <input
                  v-model="pwdForm.newPwd"
                  :type="showNew ? 'text' : 'password'"
                  class="form-input"
                  placeholder="••••••••"
                  autocomplete="new-password"
                />
                <button type="button" class="eye-btn" @click="showNew = !showNew" aria-label="Afficher/Masquer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                    <template v-if="!showNew">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </template>
                    <template v-else>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </template>
                  </svg>
                </button>
              </div>
            </div>

            <div class="field-wrap">
              <label class="field-label">Confirmer le nouveau mot de passe</label>
              <div class="pwd-wrap">
                <input
                  v-model="pwdForm.confirm"
                  :type="showConfirm ? 'text' : 'password'"
                  class="form-input"
                  placeholder="••••••••"
                  autocomplete="new-password"
                />
                <button type="button" class="eye-btn" @click="showConfirm = !showConfirm" aria-label="Afficher/Masquer">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                    <template v-if="!showConfirm">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </template>
                    <template v-else>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </template>
                  </svg>
                </button>
              </div>
            </div>

            <div class="pwd-strength" v-if="pwdForm.newPwd">
              <div class="strength-bar">
                <div class="strength-fill" :class="strengthClass" :style="{ width: strengthPercent + '%' }"></div>
              </div>
              <span class="strength-label" :class="strengthClass">{{ strengthLabel }}</span>
            </div>

            <button type="submit" class="btn-primary" :disabled="savingPwd">
              {{ savingPwd ? 'Modification…' : 'Modifier le mot de passe' }}
            </button>
            <p v-if="pwdSuccess" class="form-success">{{ pwdSuccess }}</p>
            <p v-if="pwdError"   class="form-error">{{ pwdError }}</p>
          </form>
        </section>

      </div><!-- /.profile-grid -->
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue';
import { clientService, type ClientProfile } from '@/services/client.service';

// ── État ─────────────────────────────────────────────────────────────────────
const loading   = ref(true);
const loadError = ref('');
const profile   = ref<ClientProfile | null>(null);

// ── Avatar / initiales ───────────────────────────────────────────────────────
const AVATAR_COLORS = ['#004B9C', '#0068D6', '#E85D04', '#7209B7', '#2DC653'];

const initials = computed(() => {
  const name = profile.value?.fullName || '';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
});

const avatarColor = computed(() => {
  const name = profile.value?.fullName || '';
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
});

const memberSince = computed(() => {
  if (!profile.value?.createdAt) return '';
  return new Date(profile.value.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
});

// ── Formulaire e-mail ────────────────────────────────────────────────────────
const emailForm    = reactive({ email: '' });
const savingEmail  = ref(false);
const emailSuccess = ref('');
const emailError   = ref('');

async function saveEmail() {
  emailSuccess.value = '';
  emailError.value   = '';
  savingEmail.value  = true;
  try {
    const res = await clientService.updateProfile({ email: emailForm.email });
    profile.value = res.data;
    emailSuccess.value = 'Adresse e-mail mise à jour.';
  } catch (e: any) {
    emailError.value = e?.response?.data?.message ?? 'Erreur lors de l\'enregistrement.';
  } finally {
    savingEmail.value = false;
  }
}

// ── Formulaire notifications ─────────────────────────────────────────────────
const notifForm    = reactive({ notifSms: false, notifWhatsapp: false, notifEmail: false });
const savingNotifs = ref(false);
const notifSuccess = ref('');
const notifError   = ref('');

async function saveNotifs() {
  notifSuccess.value = '';
  notifError.value   = '';
  savingNotifs.value = true;
  try {
    const res = await clientService.updateProfile({
      notifSms:     notifForm.notifSms,
      notifWhatsapp: notifForm.notifWhatsapp,
      notifEmail:   notifForm.notifEmail,
    });
    profile.value = res.data;
    notifSuccess.value = 'Préférences de notification sauvegardées.';
  } catch (e: any) {
    notifError.value = e?.response?.data?.message ?? 'Erreur lors de l\'enregistrement.';
  } finally {
    savingNotifs.value = false;
  }
}

// ── Formulaire mot de passe ──────────────────────────────────────────────────
const pwdForm   = reactive({ current: '', newPwd: '', confirm: '' });
const showCurrent = ref(false);
const showNew     = ref(false);
const showConfirm = ref(false);
const savingPwd   = ref(false);
const pwdSuccess  = ref('');
const pwdError    = ref('');

const strengthScore = computed(() => {
  const p = pwdForm.newPwd;
  if (!p) return 0;
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[A-Z]/.test(p)) score++;
  if (/[0-9]/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p)) score++;
  return score;
});

const strengthPercent = computed(() => (strengthScore.value / 5) * 100);

const strengthClass = computed(() => {
  if (strengthScore.value <= 1) return 'strength--weak';
  if (strengthScore.value <= 3) return 'strength--medium';
  return 'strength--strong';
});

const strengthLabel = computed(() => {
  if (strengthScore.value <= 1) return 'Faible';
  if (strengthScore.value <= 3) return 'Moyen';
  return 'Fort';
});

async function savePwd() {
  pwdSuccess.value = '';
  pwdError.value   = '';

  if (!pwdForm.current || !pwdForm.newPwd || !pwdForm.confirm) {
    pwdError.value = 'Tous les champs sont obligatoires.';
    return;
  }
  if (pwdForm.newPwd.length < 8) {
    pwdError.value = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    return;
  }
  if (pwdForm.newPwd !== pwdForm.confirm) {
    pwdError.value = 'Les mots de passe ne correspondent pas.';
    return;
  }

  savingPwd.value = true;
  try {
    await clientService.changePassword({ currentPassword: pwdForm.current, newPassword: pwdForm.newPwd });
    pwdSuccess.value = 'Mot de passe modifié avec succès.';
    pwdForm.current  = '';
    pwdForm.newPwd   = '';
    pwdForm.confirm  = '';
    if (profile.value) profile.value.mustChangePassword = false;
  } catch (e: any) {
    pwdError.value = e?.response?.data?.message ?? 'Erreur lors de la modification.';
  } finally {
    savingPwd.value = false;
  }
}

// ── Chargement initial ───────────────────────────────────────────────────────
onMounted(async () => {
  try {
    const res = await clientService.getProfile();
    profile.value = res.data;
    emailForm.email       = res.data.email ?? '';
    notifForm.notifSms     = res.data.notifSms;
    notifForm.notifWhatsapp = res.data.notifWhatsapp;
    notifForm.notifEmail   = res.data.notifEmail;
  } catch (e: any) {
    loadError.value = e?.response?.data?.message ?? 'Impossible de charger le profil.';
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* ── Page ───────────────────────────────────────────────────────────────────── */
.profile-page {
  max-width: 900px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
}

/* ── En-tête ────────────────────────────────────────────────────────────────── */
.profile-header {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.profile-avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}

.profile-name {
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin: 0 0 var(--space-1);
}

.profile-username {
  font-size: 0.82rem;
  color: var(--color-text-muted);
  margin: var(--space-1) 0 0;
}

.profile-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin: 0;
}

.profile-badge {
  font-size: 0.75rem;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--color-primary-100, #dbeafe);
  color: var(--color-primary-700, #1d4ed8);
  font-weight: 600;
}

.profile-badge--warn {
  background: #fef3c7;
  color: #92400e;
}

/* ── Loading / Erreur ───────────────────────────────────────────────────────── */
.profile-loading {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  color: var(--color-text-secondary);
  padding: var(--space-8) 0;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

.profile-error {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-error, #dc2626);
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: var(--radius-md, 8px);
  padding: var(--space-3) var(--space-4);
}

/* ── Bannière mot de passe provisoire ──────────────────────────────────────── */
.pwd-warn-banner {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: #fef3c7;
  border: 1px solid #f59e0b;
  border-radius: var(--radius-md, 8px);
  padding: var(--space-3) var(--space-4);
  color: #92400e;
  font-size: 0.88rem;
  margin-bottom: var(--space-5);
}

/* ── Grille ─────────────────────────────────────────────────────────────────── */
.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
  gap: var(--space-5);
}

/* ── Carte ──────────────────────────────────────────────────────────────────── */
.profile-card {
  background: var(--color-surface, #fff);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-lg, 12px);
  padding: var(--space-5);
}

.card-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-text-primary);
  margin: 0 0 var(--space-4);
}

.card-desc {
  font-size: 0.85rem;
  color: var(--color-text-secondary);
  margin: calc(-1 * var(--space-2)) 0 var(--space-4);
}

/* ── Infos ──────────────────────────────────────────────────────────────────── */
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
  margin-bottom: var(--space-3);
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-item--full {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.info-value {
  font-size: 0.95rem;
  color: var(--color-text-primary);
  font-weight: 500;
}

.font-mono {
  font-family: 'Courier New', Courier, monospace;
  font-size: 0.88rem;
}

.info-note {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: 0.78rem;
  color: var(--color-text-muted);
  background: var(--color-bg-alt, #f9fafb);
  border-radius: var(--radius-sm, 6px);
  padding: var(--space-2) var(--space-3);
}

/* ── Formulaires ────────────────────────────────────────────────────────────── */
.profile-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.form-row {
  display: flex;
  gap: var(--space-2);
}

.form-row .form-input {
  flex: 1;
}

.profile-form--col {
  gap: var(--space-4);
}

.form-input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--color-border, #d1d5db);
  border-radius: var(--radius-md, 8px);
  font-size: 0.92rem;
  color: var(--color-text-primary);
  background: var(--color-bg, #fff);
  outline: none;
  transition: border-color 0.15s;
  box-sizing: border-box;
}

.form-input:focus {
  border-color: var(--color-primary, #004B9C);
  box-shadow: 0 0 0 3px rgba(0, 75, 156, 0.12);
}

.form-success {
  font-size: 0.85rem;
  color: #16a34a;
  margin: 0;
}

.form-error {
  font-size: 0.85rem;
  color: var(--color-error, #dc2626);
  margin: 0;
}

/* ── Bouton principal ───────────────────────────────────────────────────────── */
.btn-primary {
  padding: 10px 20px;
  background: var(--color-primary, #004B9C);
  color: #fff;
  border: none;
  border-radius: var(--radius-md, 8px);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;
  white-space: nowrap;
}

.btn-primary:hover:not(:disabled) {
  background: #0056b8;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ── Notifications ──────────────────────────────────────────────────────────── */
.notif-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.notif-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border: 1px solid var(--color-border, #e5e7eb);
  border-radius: var(--radius-md, 8px);
  cursor: pointer;
  transition: background 0.12s;
}

.notif-item:hover {
  background: var(--color-bg-alt, #f9fafb);
}

.notif-icon {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm, 6px);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.notif-icon--sms     { background: #dbeafe; color: #1d4ed8; }
.notif-icon--whatsapp { background: #dcfce7; color: #16a34a; }
.notif-icon--email   { background: #fde8d8; color: #c2410c; }

.notif-label {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.notif-name {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.notif-desc {
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

/* ── Toggle switch ──────────────────────────────────────────────────────────── */
.toggle {
  width: 44px;
  height: 24px;
  border-radius: 999px;
  background: var(--color-border, #d1d5db);
  position: relative;
  flex-shrink: 0;
  transition: background 0.2s;
  cursor: pointer;
}

.toggle::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0,0,0,.2);
  transition: transform 0.2s;
}

.toggle--on {
  background: var(--color-primary, #004B9C);
}

.toggle--on::after {
  transform: translateX(20px);
}

/* ── Mot de passe ───────────────────────────────────────────────────────────── */
.field-wrap {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.field-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--color-text-secondary);
}

.pwd-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.pwd-wrap .form-input {
  padding-right: 44px;
}

.eye-btn {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--color-text-muted);
  display: flex;
  align-items: center;
  padding: 0;
}

/* ── Force mot de passe ─────────────────────────────────────────────────────── */
.pwd-strength {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.strength-bar {
  flex: 1;
  height: 5px;
  background: var(--color-border, #e5e7eb);
  border-radius: 999px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s, background 0.3s;
}

.strength-label {
  font-size: 0.78rem;
  font-weight: 600;
  min-width: 50px;
}

.strength--weak   .strength-fill,
.strength--weak   { background: #ef4444; color: #ef4444; }
.strength--medium .strength-fill,
.strength--medium { background: #f59e0b; color: #d97706; }
.strength--strong .strength-fill,
.strength--strong { background: #22c55e; color: #16a34a; }

/* ── Responsive ─────────────────────────────────────────────────────────────── */
@media (max-width: 600px) {
  .profile-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .profile-grid {
    grid-template-columns: 1fr;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    flex-direction: column;
  }
}
</style>
