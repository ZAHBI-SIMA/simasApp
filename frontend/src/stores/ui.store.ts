import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const sidebarCollapsed = ref(false);
  const hidePublicHeader = ref(false);

  // Toast notifications
  interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
  }

  const toasts = ref<Toast[]>([]);

  // ── Sidebar ──────────────────────────────────────────────────────────────
  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  };

  // ── Toasts ────────────────────────────────────────────────────────────────
  const addToast = (type: Toast['type'], message: string, duration = 4000) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    toasts.value.push({ id, type, message, duration });

    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }

    return id;
  };

  const removeToast = (id: string) => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  };

  // Helpers raccourcis
  const toast = {
    success: (msg: string) => addToast('success', msg),
    error: (msg: string) => addToast('error', msg, 6000),
    warning: (msg: string) => addToast('warning', msg),
    info: (msg: string) => addToast('info', msg),
  };

  return {
    sidebarCollapsed,
    hidePublicHeader,
    toggleSidebar,
    toasts,
    addToast,
    removeToast,
    toast,
  };
});
