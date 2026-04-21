import axios from 'axios';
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
        window.location.href = '/auth/admin/login';
      } else {
        window.location.href = '/auth/login';
      }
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
