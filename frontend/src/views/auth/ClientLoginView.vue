<template>
  <div class="login-page">

    <!-- ── Panneau gauche ─────────────────────────────────────────────────── -->
    <div class="login-left">
      <!-- Logo -->
      <RouterLink to="/" class="left-logo" aria-label="Retour à l'accueil">
        <img src="@/assets/logo_sim.webp" alt="SIM ASSURANCES" class="logo-image" />
      </RouterLink>

      <!-- Contenu central -->
      <div class="left-body">
        <h1 class="left-title">Bon retour !</h1>
        <p class="left-sub">
           Bienvenue sur votre espace personnel SIMAS.<br>
          Gérez vos contrats et sinistres en toute sécurité.
        </p>
        <div class="left-shield">🔐</div>
      </div>

      <!-- Footer gauche -->
      <p class="left-footer">© {{ year }} SIM ASSURANCES CI — Agréé CIMA</p>
    </div>

    <!-- ── Panneau droit ──────────────────────────────────────────────────── -->
    <div class="login-right">
      <div class="form-wrapper">

        <!-- Retour -->
        <RouterLink to="/" class="back-link">← Retour à l'accueil</RouterLink>

        <!-- En-tête -->
        <div class="form-header">
          <h2 class="form-title">Connexion</h2>
          <p class="form-subtitle">Vos identifiants vous ont été communiqués après votre souscription</p>
        </div>

        <!-- Formulaire -->
        <form @submit.prevent="handleLogin" class="auth-form" novalidate>

          <!-- Email / Téléphone -->
          <div class="field">
            <label for="email" class="field-label">
              {{ form.email.includes('@') ? 'Adresse email' : 'Email ou téléphone' }}
            </label>
            <input
              id="email"
              v-model="form.email"
              type="text"
              class="field-input"
              :class="{ error: errors.email }"
              placeholder="email@exemple.com ou téléphone"
              autocomplete="username"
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
                :class="{ error: errors.password }"
                placeholder="••••••••"
                autocomplete="current-password"
                @blur="validatePassword"
              />
              <button type="button" class="pw-toggle" @click="showPw = !showPw">
                {{ showPw ? '🙈' : '👁️' }}
              </button>
            </div>
            <span v-if="errors.password" class="field-error">{{ errors.password }}</span>
          </div>

          <!-- Options -->
          <div class="form-opts">
            <label class="check-label">
              <input v-model="form.rememberMe" type="checkbox" />
              <span>Se souvenir de moi</span>
            </label>
            <RouterLink to="/forgot-password" class="forgot-link">Mot de passe oublié ?</RouterLink>
          </div>

          <!-- Erreur globale -->
          <Transition name="fade">
            <div v-if="globalError" class="global-error">⚠️ {{ globalError }}</div>
          </Transition>

          <!-- Bouton -->
          <button type="submit" class="btn-login" :disabled="loading">
            <span v-if="loading" class="spinner" />
            {{ loading ? 'Connexion…' : 'Se connecter' }}
          </button>

        </form>

        <!-- Info : compte créé automatiquement après souscription -->
        <p class="info-account">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14" style="flex-shrink:0;margin-top:1px"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          Votre compte est créé automatiquement après le paiement de votre souscription.
        </p>

      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import { authService } from '@/services/auth.service';
import type { LoginPayload } from '@/types';

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const year = computed(() => new Date().getFullYear());

const form = reactive<LoginPayload & { rememberMe: boolean }>({
  email: '',
  password: '',
  rememberMe: false,
});

const errors = reactive({ email: '', password: '' });
const globalError = ref('');
const loading = ref(false);
const showPw = ref(false);

const validateEmail = () => {
  if (!form.email) { errors.email = 'Ce champ est requis'; return; }
  errors.email = '';
};

const validatePassword = () => {
  if (!form.password) { errors.password = 'Le mot de passe est requis'; return; }
  if (form.password.length < 6) { errors.password = 'Minimum 6 caractères'; return; }
  errors.password = '';
};

const handleLogin = async () => {
  validateEmail();
  validatePassword();
  if (errors.email || errors.password) return;

  loading.value = true;
  globalError.value = '';

  try {
    const response = await authService.login({ email: form.email, password: form.password });

    if (response.success && response.data) {
      const { user, token } = response.data;

      // Le token contient type: 'admin' | 'client' — on vérifie le rôle
      const isAdmin = user.role && user.role !== 'client';

      if (isAdmin) {
        authStore.setAdminSession({ token, user: user as any });
        const redirect = route.query.redirect as string;
        router.push(redirect || '/admin/dashboard');
      } else {
        authStore.setClientSession({ token, user: user as any });
        const redirect = route.query.redirect as string;
        router.push(redirect || '/client/dashboard');
      }
    } else {
      globalError.value = response.message || 'Identifiants invalides';
    }
  } catch (err: any) {
    globalError.value = err.response?.data?.message || 'Erreur de connexion. Réessayez.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* ── Layout split-screen ──────────────────────────────────────────────────── */
.login-page {
  display: grid;
  grid-template-columns: 420px 1fr;
  min-height: 100vh;
}

/* ── Panneau gauche ───────────────────────────────────────────────────────── */
.login-left {
  background: linear-gradient(160deg, #003580 0%, #004B9C 45%, #1a6ec7 100%);
  display: flex;
  flex-direction: column;
  padding: 40px 48px;
  position: relative;
  overflow: hidden;
}

/* Cercles décoratifs */
.login-left::before,
.login-left::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  opacity: 0.08;
  background: white;
}
.login-left::before { width: 400px; height: 400px; bottom: -120px; right: -120px; }
.login-left::after  { width: 200px; height: 200px; top: 60px; right: 20px; }

.left-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 1;
  text-decoration: none;
  cursor: pointer;
}
.logo-icon { font-size: 1.8rem; }
.logo-name {
  font-size: 1.1rem;
  font-weight: 700;
  color: white;
  letter-spacing: 0.3px;
}

.left-body {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 1;
}

.left-title {
  font-size: 3rem;
  font-weight: 900;
  color: white;
  line-height: 1.1;
  letter-spacing: -1px;
  margin-bottom: 20px;
}

.left-sub {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.7;
  max-width: 280px;
  margin-bottom: 40px;
}

.left-shield {
  font-size: 4rem;
  opacity: 0.4;
}

.left-footer {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.45);
  z-index: 1;
}

/* ── Panneau droit ───────────────────────────────────────────────────────── */
.login-right {
  background: #f8f9fc;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.form-wrapper {
  width: 100%;
  max-width: 420px;
  background: white;
  border-radius: 20px;
  padding: 48px 40px;
  box-shadow: 0 8px 40px rgba(0, 75, 156, 0.08);
}

.form-header {
  margin-bottom: 32px;
}

.form-title {
  font-size: 1.75rem;
  font-weight: 800;
  color: #1a1a2e;
  margin-bottom: 6px;
}

.form-subtitle {
  font-size: 0.9rem;
  color: #6b7280;
}

/* ── Champs ─────────────────────────────────────────────────────────────── */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 24px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: #374151;
  letter-spacing: 0.3px;
}

.field-input {
  padding: 12px 16px;
  border: 1.5px solid #e5e7eb;
  border-radius: 12px;
  font-size: 0.9rem;
  font-family: inherit;
  color: #1a1a2e;
  background: #f9fafb;
  transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
  width: 100%;
  box-sizing: border-box;
}

.field-input:focus {
  outline: none;
  border-color: #004B9C;
  background: white;
  box-shadow: 0 0 0 4px rgba(0, 75, 156, 0.08);
}

.field-input.error {
  border-color: #ef4444;
}

.field-error {
  font-size: 0.75rem;
  color: #ef4444;
  font-weight: 600;
}

.pw-wrap {
  position: relative;
}

.pw-wrap .field-input {
  padding-right: 48px;
}

.pw-toggle {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 4px;
  line-height: 1;
}

.form-opts {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
}

.check-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #6b7280;
}

.check-label input { accent-color: #004B9C; cursor: pointer; }

.forgot-link {
  color: #004B9C;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.85rem;
  transition: color 0.2s;
}
.forgot-link:hover { color: #003580; }

.global-error {
  padding: 12px 16px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.25);
  color: #dc2626;
  font-size: 0.85rem;
  font-weight: 600;
}

/* ── Bouton ─────────────────────────────────────────────────────────────── */
.btn-login {
  padding: 14px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #004B9C 0%, #1a6ec7 100%);
  color: white;
  font-size: 0.95rem;
  font-weight: 700;
  font-family: inherit;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 0.2s, box-shadow 0.2s;
  letter-spacing: 0.3px;
}

.btn-login:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 75, 156, 0.35);
}

.btn-login:disabled { opacity: 0.6; cursor: not-allowed; }

.spinner {
  width: 16px;
  height: 16px;
  border: 2.5px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ── Retour ──────────────────────────────────────────────────────────────── */
.back-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.82rem;
  color: #9ca3af;
  text-decoration: none;
  margin-bottom: 24px;
  transition: color 0.2s;
}
.back-link:hover { color: #004B9C; }

/* ── Info compte ─────────────────────────────────────────────────────────── */
.info-account {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  text-align: left;
  font-size: 0.8rem;
  color: #6b7280;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 10px 14px;
  line-height: 1.5;
  margin-top: 4px;
}


/* ── Transitions ──────────────────────────────────────────────────────────── */
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* ── Responsive ──────────────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .login-page { grid-template-columns: 1fr; }
  .login-left { display: none; }
  .login-right { padding: 24px 16px; background: white; }
  .form-wrapper { box-shadow: none; padding: 32px 24px; }
}
</style>
