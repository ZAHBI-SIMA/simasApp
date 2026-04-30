import axios, { AxiosError } from 'axios';
import { useAuthStore } from '@/stores/auth.store';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Intercepteur requête — injecter JWT ─────────────────────────────────────
api.interceptors.request.use((config) => {
  try {
    const auth = useAuthStore();
    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
  } catch {
    // Pinia pas encore initialisé
  }
  return config;
});

// ── Détection erreur réseau (backend KO / timeout / hors-ligne) ──────────────
/**
 * Vrai si l'erreur axios reflète une indisponibilité du backend (et non une
 * réponse HTTP applicative). Les services peuvent alors basculer sur un
 * fallback offline (catalogue local + file de rejeu).
 */
export function isOfflineError(error: unknown): boolean {
  if (error instanceof OfflineError) return true;
  if (!axios.isAxiosError(error)) return false;
  const ax = error as AxiosError;
  if (!ax.response) return true;
  const status = ax.response.status;
  return status === 502 || status === 503 || status === 504;
}

/** Erreur typée propagée quand le backend est injoignable. */
export class OfflineError extends Error {
  readonly offline = true as const;
  constructor(message = 'Backend injoignable') {
    super(message);
    this.name = 'OfflineError';
  }
}

// ── Intercepteur réponse — gérer les erreurs globalement ────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const reqUrl: string = error.config?.url || '';
    const isAuthEndpoint = reqUrl.includes('/auth/');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      try {
        const auth = useAuthStore();
        auth.logout();
      } catch {/* silent */}

      const currentPath = window.location.pathname;
      if (currentPath.startsWith('/admin')) {
        window.location.href = '/';
      } else {
        window.location.href = '/';
      }
    }

    if (isOfflineError(error)) {
      return Promise.reject(new OfflineError(error.message || 'Backend injoignable'));
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'Une erreur est survenue';

    return Promise.reject(new Error(message));
  }
);

export { api as apiClient };
export default api;
