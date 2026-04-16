import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createI18n } from 'vue-i18n';
import App from './App.vue';
import router from './router';
import fr from './locales/fr';
import en from './locales/en';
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
