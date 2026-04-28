/**
 * useAppNotifications — composable universel
 * Délègue automatiquement vers le bon store de notifications
 * en fonction du type d'utilisateur connecté :
 *   - admin / gestionnaire → useNotificationsStore  (offset-based)
 *   - partenaire           → usePartnerNotificationsStore (page-based)
 */

import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notifications.store';
import { usePartnerNotificationsStore } from '@/stores/partner-notifications.store';

export function useAppNotifications() {
  const authStore    = useAuthStore();
  const adminStore   = useNotificationsStore();
  const partnerStore = usePartnerNotificationsStore();

  const isPartner = computed(() => authStore.isPartenaire);

  // ── État réactif ─────────────────────────────────────────────────────────
  const notifications = computed(() =>
    isPartner.value ? partnerStore.notifications : adminStore.notifications
  );
  const unreadCount = computed(() =>
    isPartner.value ? partnerStore.unreadCount : adminStore.unreadCount
  );
  const loading = computed(() =>
    isPartner.value ? partnerStore.loading : adminStore.loading
  );
  const hasUnread = computed(() =>
    isPartner.value ? partnerStore.hasUnread : adminStore.hasUnread
  );
  const total = computed(() =>
    isPartner.value ? partnerStore.total : adminStore.total
  );

  // ── Pagination ────────────────────────────────────────────────────────────
  const hasPrev = computed(() =>
    isPartner.value
      ? partnerStore.page > 1
      : adminStore.offset > 0
  );
  const hasNext = computed(() =>
    isPartner.value
      ? partnerStore.page * partnerStore.limit < partnerStore.total
      : adminStore.offset + adminStore.limit < adminStore.total
  );
  const paginationLabel = computed(() => {
    if (isPartner.value) {
      const s = (partnerStore.page - 1) * partnerStore.limit + 1;
      const e = Math.min(partnerStore.page * partnerStore.limit, partnerStore.total);
      return `${s}–${e} / ${partnerStore.total}`;
    }
    const s = adminStore.offset + 1;
    const e = Math.min(adminStore.offset + adminStore.limit, adminStore.total);
    return `${s}–${e} / ${adminStore.total}`;
  });

  // ── Actions ───────────────────────────────────────────────────────────────
  const fetchNotifications = () => {
    if (isPartner.value) {
      partnerStore.fetchNotifications(1, 15);
    } else {
      adminStore.fetchNotifications(20, 0);
    }
  };

  const loadNext = () => {
    if (isPartner.value) {
      partnerStore.fetchNotifications(partnerStore.page + 1, partnerStore.limit);
    } else {
      adminStore.fetchNotifications(adminStore.limit, adminStore.offset + adminStore.limit);
    }
  };

  const loadPrev = () => {
    if (isPartner.value) {
      if (partnerStore.page > 1) partnerStore.fetchNotifications(partnerStore.page - 1, partnerStore.limit);
    } else {
      adminStore.fetchNotifications(adminStore.limit, Math.max(0, adminStore.offset - adminStore.limit));
    }
  };

  const updateUnreadCount = () =>
    isPartner.value ? partnerStore.updateUnreadCount() : adminStore.updateUnreadCount();

  const markAsRead = (id: string) =>
    isPartner.value ? partnerStore.markAsRead(id) : adminStore.markAsRead(id);

  const markAllAsRead = () =>
    isPartner.value ? partnerStore.markAllAsRead() : adminStore.markAllAsRead();

  const deleteNotification = (id: string) =>
    isPartner.value ? partnerStore.deleteNotification(id) : adminStore.deleteNotification(id);

  const deleteAllNotifications = () =>
    isPartner.value ? partnerStore.deleteAllNotifications() : adminStore.deleteAllNotifications();

  return {
    notifications,
    unreadCount,
    loading,
    hasUnread,
    total,
    hasPrev,
    hasNext,
    paginationLabel,
    fetchNotifications,
    loadNext,
    loadPrev,
    updateUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  };
}
