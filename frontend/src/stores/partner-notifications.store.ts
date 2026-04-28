import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { partnerNotificationsService, type PartnerNotification } from '@/services/partner-notifications.service';

export const usePartnerNotificationsStore = defineStore('partnerNotifications', () => {
  // State
  const notifications = ref<PartnerNotification[]>([]);
  const unreadCount = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const limit = ref(15);
  const page = ref(1);
  const total = ref(0);

  // Computed
  const unreadNotifications = computed(() =>
    notifications.value.filter(n => !n.isRead)
  );

  const hasUnread = computed(() => unreadCount.value > 0);

  /**
   * Fetch notifications from the server
   */
  const fetchNotifications = async (pageNum = 1, pageSize = 15) => {
    loading.value = true;
    error.value = null;

    try {
      const result: any = await partnerNotificationsService.getNotifications({
        page: pageNum,
        limit: pageSize,
      });

      notifications.value = result.data ?? [];
      total.value = result.meta?.total ?? 0;
      unreadCount.value = result.meta?.unread ?? 0;
      limit.value = pageSize;
      page.value = pageNum;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch notifications';
      console.error('Error fetching notifications:', err);
    } finally {
      loading.value = false;
    }
  };

  /**
   * Update unread count
   */
  const updateUnreadCount = async () => {
    try {
      const result: any = await partnerNotificationsService.getUnreadCount();
      unreadCount.value = result.data?.unread ?? 0;
    } catch (err: any) {
      console.error('Error fetching unread count:', err);
    }
  };

  /**
   * Mark a notification as read
   */
  const markAsRead = async (id: string) => {
    try {
      const updated: any = await partnerNotificationsService.markAsRead(id);

      const index = notifications.value.findIndex(n => n.id === id);
      if (index !== -1) {
        notifications.value[index] = updated.data;
        unreadCount.value = Math.max(0, unreadCount.value - 1);
      }
    } catch (err: any) {
      console.error('Error marking notification as read:', err);
    }
  };

  /**
   * Mark all notifications as read
   */
  const markAllAsRead = async () => {
    try {
      await partnerNotificationsService.markAllAsRead();

      notifications.value.forEach(n => {
        n.isRead = true;
        n.readAt = new Date().toISOString();
      });
      unreadCount.value = 0;
    } catch (err: any) {
      console.error('Error marking all notifications as read:', err);
    }
  };

  /**
   * Delete a notification
   */
  const deleteNotification = async (id: string) => {
    try {
      await partnerNotificationsService.deleteNotification(id);

      const index = notifications.value.findIndex(n => n.id === id);
      if (index !== -1) {
        const wasUnread = !notifications.value[index].isRead;
        notifications.value.splice(index, 1);

        if (wasUnread) {
          unreadCount.value = Math.max(0, unreadCount.value - 1);
        }
        total.value = Math.max(0, total.value - 1);
      }
    } catch (err: any) {
      console.error('Error deleting notification:', err);
    }
  };

  /**
   * Delete all notifications
   */
  const deleteAllNotifications = async () => {
    try {
      await partnerNotificationsService.deleteAllNotifications();
      notifications.value = [];
      unreadCount.value = 0;
      total.value = 0;
    } catch (err: any) {
      console.error('Error deleting all notifications:', err);
    }
  };

  return {
    // State
    notifications,
    unreadCount,
    loading,
    error,
    limit,
    page,
    total,
    // Computed
    unreadNotifications,
    hasUnread,
    // Methods
    fetchNotifications,
    updateUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    deleteAllNotifications,
  };
});
