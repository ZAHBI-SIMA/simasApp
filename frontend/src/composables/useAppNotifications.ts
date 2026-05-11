/**
 * useAppNotifications — composable universel
 * Délègue automatiquement vers le bon store de notifications
 * en fonction du type d'utilisateur connecté :
 *   - admin        → useNotificationsStore            (offset-based)
 *   - gestionnaire → useGestionnaireNotificationsStore (offset-based)
 *   - partenaire   → usePartnerNotificationsStore      (page-based)
 */

import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notifications.store';
import { useGestionnaireNotificationsStore } from '@/stores/gestionnaire-notifications.store';
import { usePartnerNotificationsStore } from '@/stores/partner-notifications.store';

export function useAppNotifications() {
  const authStore    = useAuthStore();
  const adminStore   = useNotificationsStore();
  const gestStore    = useGestionnaireNotificationsStore();
  const partnerStore = usePartnerNotificationsStore();

  const isPartner      = computed(() => authStore.isPartenaire);
  const isGestionnaire = computed(() => authStore.isGestionnaire);

  // Sélection dynamique du store actif
  const activeStore = computed(() => {
    if (isPartner.value)      return partnerStore as any;
    if (isGestionnaire.value) return gestStore    as any;
    return adminStore as any;
  });

  // ── État réactif ──────────────────────────────────────────────────────────
  const notifications   = computed(() => activeStore.value.notifications);
  const unreadCount     = computed(() => activeStore.value.unreadCount);
  const loading         = computed(() => activeStore.value.loading);
  const hasUnread       = computed(() => activeStore.value.hasUnread);
  const total           = computed(() => activeStore.value.total);

  // ── Pagination ─────────────────────────────────────────────────────────────
  const hasPrev = computed(() => {
    if (isPartner.value) return partnerStore.page > 1;
    return activeStore.value.offset > 0;
  });
  const hasNext = computed(() => {
    if (isPartner.value) return partnerStore.page * partnerStore.limit < partnerStore.total;
    const s = activeStore.value;
    return s.offset + s.limit < s.total;
  });
  const paginationLabel = computed(() => {
    if (isPartner.value) {
      const s = (partnerStore.page - 1) * partnerStore.limit + 1;
      const e = Math.min(partnerStore.page * partnerStore.limit, partnerStore.total);
      return `${s}–${e} / ${partnerStore.total}`;
    }
    const s = activeStore.value;
    const from = s.offset + 1;
    const to   = Math.min(s.offset + s.limit, s.total);
    return `${from}–${to} / ${s.total}`;
  });

  // ── Actions ────────────────────────────────────────────────────────────────
  const fetchNotifications = () => {
    if (isPartner.value) {
      partnerStore.fetchNotifications(1, 15);
    } else {
      activeStore.value.fetchNotifications(20, 0);
    }
  };

  const loadNext = () => {
    if (isPartner.value) {
      partnerStore.fetchNotifications(partnerStore.page + 1, partnerStore.limit);
    } else {
      const s = activeStore.value;
      s.fetchNotifications(s.limit, s.offset + s.limit);
    }
  };

  const loadPrev = () => {
    if (isPartner.value) {
      if (partnerStore.page > 1) partnerStore.fetchNotifications(partnerStore.page - 1, partnerStore.limit);
    } else {
      const s = activeStore.value;
      s.fetchNotifications(s.limit, Math.max(0, s.offset - s.limit));
    }
  };

  const updateUnreadCount   = () => activeStore.value.updateUnreadCount();
  const markAsRead          = (id: string) => activeStore.value.markAsRead(id);
  const markAllAsRead       = () => activeStore.value.markAllAsRead();
  const deleteNotification  = (id: string) => activeStore.value.deleteNotification(id);
  const deleteAllNotifications = () => activeStore.value.deleteAllNotifications();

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
