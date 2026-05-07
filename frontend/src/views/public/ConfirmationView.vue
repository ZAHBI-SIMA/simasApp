<template>
  <div class="conf-page">
    <div
      class="conf-card"
      :class="{
        'conf-card--success': state === 'done',
        'conf-card--error':   state === 'error',
      }"
    >

      <!-- ── Chargement ─────────────────────────────────────────────────────── -->
      <template v-if="state === 'loading'">
        <div class="conf-spinner" />
        <h2 class="conf-title">Finalisation en cours…</h2>
        <p class="conf-sub">
          Nous activons votre souscription, veuillez patienter.
          <span v-if="attempt > 1" class="conf-retry">Tentative {{ attempt }}/4…</span>
        </p>
      </template>

      <!-- ── Succès ─────────────────────────────────────────────────────────── -->
      <template v-else-if="state === 'done'">
        <div class="conf-icon conf-icon--ok">✓</div>
        <h2 class="conf-title">Paiement confirmé !</h2>
        <p class="conf-sub">Redirection vers votre espace assuré…</p>
        <div class="conf-progress">
          <div class="conf-progress-bar" />
        </div>
      </template>

      <!-- ── Erreur ─────────────────────────────────────────────────────────── -->
      <template v-else>
        <div class="conf-icon conf-icon--err">!</div>
        <h2 class="conf-title">Connexion automatique impossible</h2>
        <p class="conf-sub">{{ errorMsg }}</p>
        <div class="conf-actions">
          <RouterLink :to="{ name: 'Login' }" class="conf-btn conf-btn--primary">
            Se connecter manuellement
          </RouterLink>
          <RouterLink to="/" class="conf-btn conf-btn--ghost">
            Retour à l'accueil
          </RouterLink>
        </div>
      </template>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import api from '@/services/api';

const route     = useRoute();
const router    = useRouter();
const authStore = useAuthStore();

const state    = ref<'loading' | 'done' | 'error'>('loading');
const errorMsg = ref('');
const attempt  = ref(1);

async function tryAutoLogin(subId: string, currentAttempt = 1): Promise<void> {
  attempt.value = currentAttempt;
  try {
    const res  = await api.post(`/subscriptions/${subId}/auto-login`);
    const data = res.data?.data ?? res.data ?? {};

    if (!data.token || !data.user) throw new Error('Réponse serveur incomplète');

    authStore.setClientSession({ token: data.token, user: data.user });
    state.value = 'done';

    // Laisser passer une fois le guard mustChangePassword
    sessionStorage.setItem('skipPasswordChange', '1');

    // Courte pause pour que l'utilisateur voie l'état de succès
    setTimeout(() => {
      router.push({ name: 'ClientDashboard', query: { nouveau: subId } });
    }, 1500);

  } catch (e: any) {
    const status = (e as any)?.response?.status;

    // 402 = webhook Wave pas encore arrivé → réessayer jusqu'à 3 fois
    if (status === 402 && currentAttempt < 4) {
      await new Promise(r => setTimeout(r, 2000));
      return tryAutoLogin(subId, currentAttempt + 1);
    }

    state.value    = 'error';
    errorMsg.value =
      (e as any)?.response?.data?.message ??
      (e as any)?.message ??
      'Erreur réseau. Veuillez réessayer ou vous connecter manuellement.';
  }
}

onMounted(() => {
  const subId = String(route.query.sub ?? '');
  if (!subId) {
    state.value    = 'error';
    errorMsg.value = "Identifiant de souscription manquant dans l'URL.";
    return;
  }
  tryAutoLogin(subId);
});
</script>

<style scoped>
.conf-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
}

.conf-card {
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, .12);
  padding: 48px 40px;
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
  transition: border-color .3s;
  border: 2px solid transparent;
}

.conf-card--success { border-color: #86EFAC; }
.conf-card--error   { border-color: #FCA5A5; }

/* ── Spinner ─────────────────────────────────────────────────────────────── */
.conf-spinner {
  width: 56px; height: 56px;
  border: 4px solid #DBEAFE;
  border-top-color: #3B82F6;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Icône résultat ───────────────────────────────────────────────────────── */
.conf-icon {
  width: 64px; height: 64px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.8rem; font-weight: 900;
}
.conf-icon--ok  { background: #DCFCE7; color: #16A34A; }
.conf-icon--err { background: #FEE2E2; color: #DC2626; }

/* ── Textes ──────────────────────────────────────────────────────────────── */
.conf-title {
  font-size: 1.4rem;
  font-weight: 700;
  color: #1E293B;
  margin: 0;
}
.conf-sub {
  font-size: 0.9rem;
  color: #64748B;
  margin: 0;
  line-height: 1.5;
}
.conf-retry {
  display: block;
  margin-top: 4px;
  font-size: 0.78rem;
  color: #93C5FD;
}

/* ── Barre de progression (état succès) ──────────────────────────────────── */
.conf-progress {
  width: 100%;
  height: 4px;
  background: #E2E8F0;
  border-radius: 2px;
  overflow: hidden;
  margin-top: 8px;
}
.conf-progress-bar {
  height: 100%;
  background: #22C55E;
  animation: progress 1.5s ease-out forwards;
}
@keyframes progress {
  from { width: 0; }
  to   { width: 100%; }
}

/* ── Boutons ─────────────────────────────────────────────────────────────── */
.conf-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  margin-top: 8px;
}
.conf-btn {
  display: block;
  padding: 12px 24px;
  border-radius: 12px;
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none;
  text-align: center;
  transition: opacity .2s;
}
.conf-btn:hover { opacity: 0.85; }
.conf-btn--primary {
  background: #2563EB;
  color: white;
}
.conf-btn--ghost {
  background: #F1F5F9;
  color: #475569;
}
</style>
