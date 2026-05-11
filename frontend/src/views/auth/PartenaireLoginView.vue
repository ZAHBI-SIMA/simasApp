<template>
  <div class="login-page">

    <!-- ── Panneau gauche ───────────────────────────────────────────────────── -->
    <div class="login-left">
      <RouterLink to="/" class="left-logo" aria-label="Retour à l'accueil">
        <img src="@/assets/logo_sim.webp" alt="SIM ASSURANCES" class="logo-img" />
      </RouterLink>

      <div class="left-body">
        <div class="left-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="52" height="52">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
          </svg>
        </div>
        <h1 class="left-title">ESPACE<br>PARTENAIRE</h1>
        <p class="left-sub">
          Portail dédié aux Partenaires agréées.<br>
          
        </p>
        <div class="left-pills">
          <span class="pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Émission de contrats
          </span>
          <span class="pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Suivi des souscriptions
          </span>
          <span class="pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Tableau de bord dédié
          </span>
        </div>
      </div>

      <p class="left-footer">© {{ year }} SIM ASSURANCES CI — Agréé CIMA</p>
    </div>

    <!-- ── Panneau droit ────────────────────────────────────────────────────── -->
    <div class="login-right">
      <div class="form-wrapper">

        <RouterLink to="/" class="back-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="15" height="15">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Retour à l'accueil
        </RouterLink>

        <div class="form-header">
          <div class="badge-portal">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
            </svg>
            Espace Partenaire
          </div>
          <h2 class="form-title">Connexion</h2>
          <p class="form-subtitle">Accès réservé aux entreprises partenaires agréées</p>
        </div>

        <form @submit.prevent="handleLogin" class="auth-form" novalidate>

          <!-- Email -->
          <div class="field">
            <label for="email" class="field-label">Adresse e-mail</label>
            <input
              id="email"
              v-model="form.email"
              type="email"
              class="field-input"
              :class="{ 'field-input--error': errors.email }"
              placeholder="partenaire@entreprise.ci"
              autocomplete="email"
              @blur="validateEmail"
            />
            <span v-if="errors.email" class="field-error">{{ errors.email }}</span>
          </div>

          <!-- Mot de passe -->
          <div class="field">
            <label for="password" class="field-label">Mot de passe</label>
            <div class="pw-wrap">
              <input
                id="password"
                v-model="form.password"
                :type="showPw ? 'text' : 'password'"
                class="field-input"
                :class="{ 'field-input--error': errors.password }"
                placeholder="••••••••"
                autocomplete="current-password"
                @blur="validatePassword"
              />
              <button type="button" class="pw-toggle" @click="showPw = !showPw"
                :aria-label="showPw ? 'Masquer le mot de passe' : 'Afficher le mot de passe'">
                <svg v-if="!showPw" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="17" height="17">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="17" height="17">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
            <span v-if="errors.password" class="field-error">{{ errors.password }}</span>
          </div>

          <!-- Erreur globale -->
          <Transition name="fade">
            <div v-if="globalError" class="global-error" role="alert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {{ globalError }}
            </div>
          </Transition>

          <!-- Bouton -->
          <button type="submit" class="btn-login" :disabled="loading">
            <span v-if="loading" class="spinner" aria-hidden="true" />
            {{ loading ? 'Connexion en cours…' : 'Se connecter' }}
          </button>

        </form>

        <p class="form-footer">
          Vos accès vous ont été fournis par l'administrateur SIMAS.
        </p>

      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const router = useRouter();
const authStore = useAuthStore();
const year = computed(() => new Date().getFullYear());

const form = reactive({ email: '', password: '' });
const errors = reactive({ email: '', password: '' });
const globalError = ref('');
const loading = ref(false);
const showPw = ref(false);

const validateEmail = () => {
  if (!form.email.trim()) {
    errors.email = 'L\'adresse e-mail est requise';
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Adresse e-mail invalide';
    return false;
  }
  errors.email = '';
  return true;
};

const validatePassword = () => {
  if (!form.password) {
    errors.password = 'Le mot de passe est requis';
    return false;
  }
  errors.password = '';
  return true;
};

const handleLogin = async () => {
  const emailOk = validateEmail();
  const passwordOk = validatePassword();
  if (!emailOk || !passwordOk) return;

  loading.value = true;
  globalError.value = '';

  try {
    const res: any = await api.post('/auth/partenaire/login', {
      email: form.email,
      password: form.password,
    });

    const { token, user } = res.data;
    // Différencier partenaire gestion (companyName) vs distributeur (name + code)
    if ('code' in user) {
      authStore.setDistributeurSession({ token, user });
      router.push('/distributeur/dashboard');
    } else {
      authStore.setPartenaireSession({ token, user });
      router.push('/partenaire/dashboard');
    }
  } catch (err: any) {
    globalError.value = err.message || 'Email ou mot de passe incorrect';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* ── Layout ────────────────────────────────────────────────────────────────── */
.login-page {
  display: grid;
  grid-template-columns: 420px 1fr;
  min-height: 100vh;
}

/* ── Panneau gauche ────────────────────────────────────────────────────────── */
.login-left {
  background: linear-gradient(160deg, #065f46 0%, #0D9488 45%, #14B8A6 100%);
  display: flex;
  flex-direction: column;
  padding: 40px 48px;
  position: relative;
  overflow: hidden;
}

.login-left::before,
.login-left::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  opacity: 0.07;
  background: white;
}
.login-left::before { width: 440px; height: 440px; bottom: -140px; right: -140px; }
.login-left::after  { width: 220px; height: 220px; top: 50px;     right: 10px; }

.left-logo { z-index: 1; text-decoration: none; cursor: pointer; }
.logo-img { height: 150px; width: auto; filter: brightness(0) invert(1); }

.left-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 1;
  gap: 16px;
}

.left-icon {
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 4px;
}

.left-title {
  font-size: 2.4rem;
  font-weight: 900;
  color: white;
  line-height: 1.1;
  letter-spacing: -0.5px;
  margin: 0;
}

.left-sub {
  font-size: 0.92rem;
  color: rgba(255, 255, 255, 0.78);
  line-height: 1.65;
  max-width: 290px;
  margin: 0;
}

.left-pills {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: rgba(255, 255, 255, 0.14);
  color: white;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  width: fit-content;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.left-footer {
  font-size: 0.72rem;
  color: rgba(255, 255, 255, 0.4);
  z-index: 1;
  margin: 0;
}

/* ── Panneau droit ─────────────────────────────────────────────────────────── */
.login-right {
  background: #f8fafb;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.form-wrapper {
  width: 100%;
  max-width: 430px;
  background: white;
  border-radius: 20px;
  padding: 48px 40px;
  box-shadow: 0 8px 40px rgba(13, 148, 136, 0.08), 0 1px 3px rgba(0,0,0,0.06);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.87rem;
  color: #0D9488;
  text-decoration: none;
  margin-bottom: 28px;
  font-weight: 500;
  transition: color 0.2s;
}
.back-link:hover { color: #065f46; }

/* ── En-tête formulaire ────────────────────────────────────────────────────── */
.form-header { margin-bottom: 30px; }

.badge-portal {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(20, 184, 166, 0.1);
  color: #0D9488;
  font-size: 0.75rem;
  font-weight: 700;
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 14px;
  border: 1px solid rgba(20, 184, 166, 0.25);
  letter-spacing: 0.02em;
}

.form-title {
  font-size: 1.7rem;
  font-weight: 800;
  color: #111827;
  margin: 0 0 6px 0;
}

.form-subtitle {
  font-size: 0.875rem;
  color: #6b7280;
  margin: 0;
}

/* ── Formulaire ────────────────────────────────────────────────────────────── */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 20px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #111827;
}

.field-input {
  padding: 11px 14px;
  border: 1.5px solid #d1d5db;
  border-radius: 10px;
  font-size: 0.925rem;
  font-family: inherit;
  color: #111827;
  background: #fff;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
  width: 100%;
}

.field-input:focus {
  outline: none;
  border-color: #0D9488;
  box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.12);
}

.field-input--error {
  border-color: #ef4444;
}
.field-input--error:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.field-error {
  font-size: 0.8rem;
  color: #ef4444;
  font-weight: 500;
}

/* ── Mot de passe ──────────────────────────────────────────────────────────── */
.pw-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.pw-wrap .field-input {
  padding-right: 44px;
}

.pw-toggle {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  color: #9ca3af;
  padding: 4px;
  display: flex;
  align-items: center;
  transition: color 0.2s;
}
.pw-toggle:hover { color: #0D9488; }

/* ── Erreur globale ────────────────────────────────────────────────────────── */
.global-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: #7f1d1d;
  font-size: 0.875rem;
  font-weight: 500;
}

/* ── Bouton principal ──────────────────────────────────────────────────────── */
.btn-login {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 13px 16px;
  background: linear-gradient(135deg, #065f46 0%, #0D9488 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.2s, box-shadow 0.2s;
  margin-top: 4px;
}
.btn-login:hover:not(:disabled) {
  opacity: 0.93;
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(13, 148, 136, 0.28);
}
.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ── Spinner ───────────────────────────────────────────────────────────────── */
.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ── Footer formulaire ─────────────────────────────────────────────────────── */
.form-footer {
  text-align: center;
  font-size: 0.78rem;
  color: #9ca3af;
  margin: 4px 0 0 0;
  line-height: 1.5;
}

/* ── Transition fade ───────────────────────────────────────────────────────── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ── Responsive ────────────────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .login-page {
    grid-template-columns: 1fr;
  }
  .login-left {
    display: none;
  }
  .login-right {
    padding: 24px 16px;
    align-items: flex-start;
    padding-top: 48px;
  }
  .form-wrapper {
    border-radius: 16px;
    padding: 32px 24px;
    box-shadow: none;
    border: 1px solid #e5e7eb;
  }
  .form-title {
    font-size: 1.5rem;
  }
}
</style>
