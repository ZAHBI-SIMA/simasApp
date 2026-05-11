import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import {
  gestionnaireNotificationsService,
  type AdminNotification,
} from '@/services/gestionnaire-notifications.service';

export const useGestionnaireNotificationsStore = defineStore('gestionnaire-notifications', () => {
  // ── State ─────────────────────────────────────────────────────────────────
  const notifications = ref<AdminNotification[]>([]);
  const unreadCount   = ref(0);
  const loading       = ref(false);
  const error         = ref<string | null>(null);
  const limit         = ref(20);
  const offset        = ref(0);
  const total         = ref(0);

  // ── Computed ──────────────────────────────────────────────────────────────
  const hasUnread = computed(() => unreadCount.value > 0);

  // ── Actions ───────────────────────────────────────────────────────────────
  const fetchNotifications = async (newLimit = 20, newOffset = 0) => {
    loading.value = true;
    error.value   = null;
    try {
      const result = await gestionnaireNotificationsService.getNotifications(newLimit, newOffset);
      notifications.value = result.notifications;
      total.value         = result.total;
      unreadCount.value   = result.unread;
      limit.value         = newLimit;
      offset.value        = newOffset;
    } catch (err: any) {
      error.value = err.message || 'Erreur lors du chargement des notifications';
    } finally {
      loading.value = false;
    }
  };

  const updateUnreadCount = async () => {
    try {
      unreadCount.value = await gestionnaireNotificationsService.getUnreadCount();
    } catch {/* silencieux */}
  };

  const markAsRead = async (id: string) => {
    try {
      const updated = await gestionnaireNotificationsService.markAsRead(id);
      const idx = notifications.value.findIndex((n) => n.id === id);
      if (idx !== -1) {
        notifications.value[idx] = updated;
        unreadCount.value = Math.max(0, unreadCount.value - 1);
      }
    } catch {/* silencieux */}
  };

  const markAllAsRead = async () => {
    try {
      await gestionnaireNotificationsService.markAllAsRead();
      notifications.value.forEach((n) => { n.isRead = true; (n as any).readAt = new Date().toISOString(); });
      unreadCount.value = 0;
    } catch {/* silencieux */}
  };

  const deleteNotification = async (id: string) => {
    try {
      await gestionnaireNotificationsService.deleteNotification(id);
      const idx = notifications.value.findIndex((n) => n.id === id);
      if (idx !== -1) {
        const wasUnread = !notifications.value[idx].isRead;
        notifications.value.splice(idx, 1);
        if (wasUnread) unreadCount.value = Math.max(0, unreadCount.value - 1);
        total.value = Math.max(0, total.value - 1);
      }
    } catch {/* silencieux */}
  };

  const deleteAllNotifications = async () => {
    try {
      await gestionnaireNotificationsService.deleteAllNotifications();
      notifications.value = [];
      unreadCount.value   = 0;
      total.value         = 0;
    } catch {/* silencieux */}
  };

  const reset = () => {
    notifications.value = [];
    unreadCount.value   = 0;
    loading.value       = false;
    error.value         = null;
    limit.value         = 20;
    offset.value        = 0;
    total.value         = 0;
  };

  return {
    notifications,
    unreadCount,
    loading,
    error,
    limit,
    offset,
    total,
    hasUnread,
    fetchNotifications,
    updateUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
    reset,
  };
});
