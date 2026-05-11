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
        <div class="left-shield">👨‍💼</div>
        <h1 class="left-title">ESPACE ADMIN</h1>
        <p class="left-sub">
          Bienvenue sur votre espace d'administration SIMAS.<br>
          Gérez les produits, souscriptions et sinistres.
        </p>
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
          <p class="form-subtitle">Email administrateur</p>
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
      // Admin page always redirects to admin dashboard
      authStore.setAdminSession({ token, user: user as any });
      const redirect = route.query.redirect as string;
      router.push(redirect || '/admin/dashboard');
    } else {
      globalError.value = response.message || 'Identifiants invalides';
    }
  } catch (err: any) {
    globalError.value =
      err.response?.data?.message ||
      err.message ||
      'Erreur de connexion. Réessayez.';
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
  font-size: 2.5rem;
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
  margin-bottom: 16px;
  opacity: 1;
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

.back-link {
  font-size: 0.9rem;
  color: #003580;
  text-decoration: none;
  margin-bottom: 32px;
  display: inline-block;
  transition: color 0.3s;
}

.back-link:hover {
  color: #002147;
}

/* ── Formulaire ───────────────────────────────────────────────────────────── */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 24px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1a1a2e;
}

.field-input {
  padding: 10px 14px;
  border: 1.5px solid #d1d5db;
  border-radius: 10px;
  font-size: 0.95rem;
  font-family: inherit;
  transition: all 0.3s;
}

.field-input:focus {
  outline: none;
  border-color: #003580;
  box-shadow: 0 0 0 3px rgba(0, 53, 128, 0.1);
}

.field-input.error {
  border-color: #ef4444;
}

.field-input.error:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.field-error {
  font-size: 0.8rem;
  color: #ef4444;
  font-weight: 500;
}

.pw-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.pw-wrap .field-input {
  width: 100%;
  padding-right: 40px;
}

.pw-toggle {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  padding: 4px;
  transition: opacity 0.2s;
}

.pw-toggle:hover {
  opacity: 0.6;
}

.form-opts {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.check-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #6b7280;
}

.check-label input {
  cursor: pointer;
  accent-color: #003580;
}

.forgot-link {
  color: #003580;
  text-decoration: none;
  transition: color 0.3s;
}

.forgot-link:hover {
  color: #002147;
}

/* ── Erreur globale ───────────────────────────────────────────────────────── */
.global-error {
  padding: 12px 16px;
  background: #fee2e2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #7f1d1d;
  font-size: 0.9rem;
  font-weight: 500;
}

/* ── Bouton ───────────────────────────────────────────────────────────────── */
.btn-login {
  padding: 12px 16px;
  background: linear-gradient(135deg, #003580 0%, #004B9C 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
}

.btn-login:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(0, 53, 128, 0.2);
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Inscription ──────────────────────────────────────────────────────────── */
.register-link {
  text-align: center;
  font-size: 0.9rem;
  color: #6b7280;
}

.link-blue {
  color: #003580;
  text-decoration: none;
  font-weight: 600;
  transition: color 0.3s;
}

.link-blue:hover {
  color: #002147;
  text-decoration: underline;
}

/* ── Transitions ──────────────────────────────────────────────────────────── */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* ── Responsive ───────────────────────────────────────────────────────────── */
@media (max-width: 768px) {
  .login-page {
    grid-template-columns: 1fr;
  }

  .login-left {
    display: none;
  }

  .form-wrapper {
    border-radius: 16px;
    padding: 32px 24px;
  }

  .form-title {
    font-size: 1.5rem;
  }
}
</style>
