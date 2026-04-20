import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { notificationsService, type AdminNotification } from '@/services/notifications.service';

export const useNotificationsStore = defineStore('notifications', () => {
  // State
  const notifications = ref<AdminNotification[]>([]);
  const unreadCount = ref(0);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const limit = ref(20);
  const offset = ref(0);
  const total = ref(0);

  // Computed
  const unreadNotifications = computed(() => 
    notifications.value.filter(n => !n.isRead)
  );

  const hasUnread = computed(() => unreadCount.value > 0);

  /**
   * Fetch notifications from the server
   */
  const fetchNotifications = async (newLimit = 20, newOffset = 0) => {
    loading.value = true;
    error.value = null;

    try {
      const result = await notificationsService.getNotifications(newLimit, newOffset);
      
      notifications.value = result.notifications;
      total.value = result.total;
      unreadCount.value = result.unread;
      limit.value = newLimit;
      offset.value = newOffset;
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch notifications';
      console.error('Error fetching notifications:', err);
    } finally {
      loading.value = false;
    }
  };

  /**
   * Get the unread count
   */
  const updateUnreadCount = async () => {
    try {
      unreadCount.value = await notificationsService.getUnreadCount();
    } catch (err: any) {
      console.error('Error fetching unread count:', err);
    }
  };

  /**
   * Mark a notification as read
   */
  const markAsRead = async (id: string) => {
    try {
      const updated = await notificationsService.markAsRead(id);
      
      const index = notifications.value.findIndex(n => n.id === id);
      if (index !== -1) {
        notifications.value[index] = updated;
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
      await notificationsService.markAllAsRead();
      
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
      await notificationsService.deleteNotification(id);
      
      const index = notifications.value.findIndex(n => n.id === id);
      if (index !== -1) {
        const wasUnread = !notifications.value[index].isRead;
        notifications.value.splice(index, 1);
        
        if (wasUnread) {
          unreadCount.value = Math.max(0, unreadCount.value - 1);
        }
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
      await notificationsService.deleteAllNotifications();
      
      notifications.value = [];
      unreadCount.value = 0;
      total.value = 0;
    } catch (err: any) {
      console.error('Error deleting all notifications:', err);
    }
  };

  /**
   * Add a new notification to the list (for real-time updates)
   */
  const addNotification = (notification: AdminNotification) => {
    notifications.value.unshift(notification);
    if (!notification.isRead) {
      unreadCount.value++;
    }
    total.value++;
  };

  /**
   * Clear error message
   */
  const clearError = () => {
    error.value = null;
  };

  /**
   * Reset the store
   */
  const reset = () => {
    notifications.value = [];
    unreadCount.value = 0;
    loading.value = false;
    error.value = null;
    limit.value = 20;
    offset.value = 0;
    total.value = 0;
  };

  return {
    // State
    notifications,
    unreadCount,
    loading,
    error,
    limit,
    offset,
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
    addNotification,
    clearError,
    reset,
  };
});
