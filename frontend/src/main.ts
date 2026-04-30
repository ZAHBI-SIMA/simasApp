import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import App from './App.vue';
import router from './router';
import fr from './locales/fr';
import en from './locales/en';
import { drain as drainOfflineQueue, size as offlineQueueSize } from './services/offlineQueue';
import './style.css';

// ── i18n ─────────────────────────────────────────────────────────────────────
const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || 'fr',
  fallbackLocale: 'fr',
  messages: { fr, en },
});

// ── App ───────────────────────────────────────────────────────────────────────
const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(i18n);

// Gestion d'erreurs globale
app.config.errorHandler = (err, _instance, info) => {
  console.error('[Vue Error]', { err, info });
};

app.mount('#app');

// ── Worker de synchronisation offline ────────────────────────────────────────
// Tente de drainer la file de requêtes (souscriptions saisies pendant que le
// backend était KO) dès que la connexion redevient disponible. Compatible avec
// le basculement vers une nouvelle base de données : il suffit que l'API
// backend pointe vers la nouvelle DATABASE_URL — toutes les opérations en
// attente y seront rejouées.
function startSyncWorker() {
  const tryDrain = () => {
    if (offlineQueueSize() === 0) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    drainOfflineQueue().catch(() => {/* erreurs déjà tracées dans la file */});
  };

  // Au démarrage si la file contient déjà des éléments
  tryDrain();

  // Au retour en ligne
  window.addEventListener('online', tryDrain);

  // Au retour de l'onglet (cache une sortie/retour de session)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tryDrain();
  });

  // Tic régulier (30 s) pour rattraper les cas où l'événement online n'est pas émis
  setInterval(tryDrain, 30_000);
}

if (typeof window !== 'undefined') {
  startSyncWorker();
}
