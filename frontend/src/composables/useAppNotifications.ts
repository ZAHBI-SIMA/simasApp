/**
 * useAppNotifications — composable universel
 * Délègue automatiquement vers le bon store de notifications
 * en fonction du type d'utilisateur connecté :
 *   - admin        → useNotificationsStore                   (offset-based)
 *   - gestionnaire → useGestionnaireNotificationsStore        (offset-based)
 *   - partenaire   → usePartnerNotificationsStore             (page-based)
 *   - distributeur → useDistributeurNotificationsStore        (page-based)
 */

import { computed } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useNotificationsStore } from '@/stores/notifications.store';
import { useGestionnaireNotificationsStore } from '@/stores/gestionnaire-notifications.store';
import { usePartnerNotificationsStore } from '@/stores/partner-notifications.store';
import { useDistributeurNotificationsStore } from '@/stores/distributeur-notifications.store';

export function useAppNotifications() {
  const authStore    = useAuthStore();
  const adminStore   = useNotificationsStore();
  const gestStore    = useGestionnaireNotificationsStore();
  const partnerStore = usePartnerNotificationsStore();
  const distStore    = useDistributeurNotificationsStore();

  const isPartner      = computed(() => authStore.isPartenaire);
  const isGestionnaire = computed(() => authStore.isGestionnaire);
  const isDistributeur = computed(() => authStore.isDistributeur);

  // Sélection dynamique du store actif
  const activeStore = computed(() => {
    if (isPartner.value)      return partnerStore as any;
    if (isGestionnaire.value) return gestStore    as any;
    if (isDistributeur.value) return distStore    as any;
    return adminStore as any;
  });

  // ── État réactif ──────────────────────────────────────────────────────────
  const notifications   = computed(() => activeStore.value.notifications);
  const unreadCount     = computed(() => activeStore.value.unreadCount);
  const loading         = computed(() => activeStore.value.loading);
  const hasUnread       = computed(() => activeStore.value.hasUnread);
  const total           = computed(() => activeStore.value.total);

  // ── Pagination ─────────────────────────────────────────────────────────────
  const isPageBased = computed(() => isPartner.value || isDistributeur.value);

  const hasPrev = computed(() => {
    if (isPageBased.value) {
      const s = isDistributeur.value ? distStore : partnerStore;
      return s.page > 1;
    }
    return activeStore.value.offset > 0;
  });
  const hasNext = computed(() => {
    if (isPageBased.value) {
      const s = isDistributeur.value ? distStore : partnerStore;
      return s.page * s.limit < s.total;
    }
    const s = activeStore.value;
    return s.offset + s.limit < s.total;
  });
  const paginationLabel = computed(() => {
    if (isPageBased.value) {
      const s = isDistributeur.value ? distStore : partnerStore;
      const from = (s.page - 1) * s.limit + 1;
      const to   = Math.min(s.page * s.limit, s.total);
      return `${from}–${to} / ${s.total}`;
    }
    const s = activeStore.value;
    const from = s.offset + 1;
    const to   = Math.min(s.offset + s.limit, s.total);
    return `${from}–${to} / ${s.total}`;
  });

  // ── Actions ────────────────────────────────────────────────────────────────
  const fetchNotifications = () => {
    if (isPageBased.value) {
      const s = isDistributeur.value ? distStore : partnerStore;
      s.fetchNotifications(1, 15);
    } else {
      activeStore.value.fetchNotifications(20, 0);
    }
  };

  const loadNext = () => {
    if (isPageBased.value) {
      const s = isDistributeur.value ? distStore : partnerStore;
      s.fetchNotifications(s.page + 1, s.limit);
    } else {
      const s = activeStore.value;
      s.fetchNotifications(s.limit, s.offset + s.limit);
    }
  };

  const loadPrev = () => {
    if (isPageBased.value) {
      const s = isDistributeur.value ? distStore : partnerStore;
      if (s.page > 1) s.fetchNotifications(s.page - 1, s.limit);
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
