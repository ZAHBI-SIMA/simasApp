<!-- <template>
  <div class="login-wrapper">
    <div class="login-card">
      <div class="login-header">
        <img src="@/assets/logosim.webp" alt="SIM ASSURANCES" class="login-logo" />
        <h1 class="login-title">Portail Gestionnaire</h1>
        <p class="login-subtitle">RelaxSanté — Espace dédié</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label class="form-label">Adresse e-mail</label>
          <input
            v-model="form.email"
            type="email"
            class="form-input"
            placeholder="gestionnaire@simassurance.com"
            autocomplete="email"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Mot de passe</label>
          <div class="input-wrapper">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="form-input"
              placeholder="••••••••"
              autocomplete="current-password"
              required
            />
            <button type="button" class="toggle-password" @click="showPassword = !showPassword" aria-label="Afficher/Masquer le mot de passe">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
                <path v-if="!showPassword" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle v-if="!showPassword" cx="12" cy="12" r="3"/>
                <path v-if="showPassword" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line v-if="showPassword" x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </button>
          </div>
        </div>

        <p v-if="error" class="form-error" role="alert">{{ error }}</p>

        <button type="submit" class="btn-login" :disabled="loading">
          <svg v-if="loading" class="spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
          </svg>
          {{ loading ? 'Connexion…' : 'Se connecter' }}
        </button>
      </form>

      <p class="login-footer">
        Accès restreint aux gestionnaires santé autorisés
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const router = useRouter();
const authStore = useAuthStore();

const form = ref({ email: '', password: '' });
const error = ref('');
const loading = ref(false);
const showPassword = ref(false);

const handleLogin = async () => {
  error.value = '';
  loading.value = true;
  try {
    const res: any = await api.post('/auth/gestionnaire/login', form.value);
    authStore.setGestionnaireSession({ token: res.data.token, user: res.data.user });
    router.push('/gestionnaire/dashboard');
  } catch (err: any) {
    error.value = err.message || 'Email ou mot de passe incorrect';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  padding: var(--space-4);
}

.login-card {
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  padding: var(--space-10) var(--space-8);
  width: 100%;
  max-width: 420px;
}

.login-header { text-align: center; margin-bottom: var(--space-8); }

.login-logo {
  height: 48px;
  width: auto;
  margin-bottom: var(--space-4);
}

.login-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--color-primary);
  margin: 0 0 var(--space-1) 0;
}

.login-subtitle {
  font-size: var(--text-sm);
  color: #059669;
  font-weight: var(--font-semibold);
  background: rgba(16,185,129,0.1);
  display: inline-block;
  padding: 3px 12px;
  border-radius: 999px;
  margin: 0;
}

.login-form { display: flex; flex-direction: column; gap: var(--space-5); }

.form-group { display: flex; flex-direction: column; gap: var(--space-2); }

.form-label {
  font-size: var(--text-sm);
  font-weight: var(--font-semibold);
  color: var(--color-text);
}

.input-wrapper { position: relative; }

.form-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-lg);
  font-size: var(--text-sm);
  font-family: var(--font-sans);
  color: var(--color-text);
  background: var(--color-bg);
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  box-sizing: border-box;
}

.input-wrapper .form-input { padding-right: 44px; }

.form-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(0,75,156,0.12);
}

.toggle-password {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  background: none; border: none; cursor: pointer;
  color: var(--color-text-muted); padding: 0; display: flex; align-items: center;
}

.form-error {
  color: var(--color-error, #ef4444);
  font-size: var(--text-sm);
  background: rgba(239,68,68,0.08);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(239,68,68,0.2);
  margin: 0;
}

.btn-login {
  display: flex; align-items: center; justify-content: center; gap: var(--space-2);
  width: 100%; padding: var(--space-3) var(--space-6);
  background: linear-gradient(135deg, #004B9C 0%, #51AEE2 100%);
  color: white; border: none; border-radius: var(--radius-lg);
  font-size: var(--text-base); font-weight: var(--font-semibold);
  font-family: var(--font-sans); cursor: pointer;
  transition: opacity var(--transition-fast), transform var(--transition-fast);
  min-height: 48px;
}

.btn-login:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
.btn-login:disabled { opacity: 0.6; cursor: not-allowed; }

@keyframes spin { to { transform: rotate(360deg); } }
.spinner { animation: spin 1s linear infinite; }

.login-footer {
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  margin: var(--space-6) 0 0 0;
}
</style> -->
