import { apiClient } from './api';

export interface AdminNotification {
  id: string;
  adminId: string;
  type: 'claim' | 'subscription' | 'user' | 'system' | 'message';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  data?: Record<string, any>;
  createdAt: string;
  readAt?: string;
}

export interface NotificationsResponse {
  notifications: AdminNotification[];
  total: number;
  unread: number;
}

class NotificationsService {
  /**
   * Get all notifications for the current admin user
   */
  async getNotifications(limit = 20, offset = 0) {
    const response = await apiClient.get<NotificationsResponse>(
      '/admin/notifications',
      {
        params: { limit, offset },
      }
    );
    return response.data;
  }

  /**
   * Get a specific notification
   */
  async getNotification(id: string) {
    const response = await apiClient.get<AdminNotification>(
      `/admin/notifications/${id}`
    );
    return response.data;
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(id: string) {
    const response = await apiClient.patch<AdminNotification>(
      `/admin/notifications/${id}/read`
    );
    return response.data;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead() {
    await apiClient.patch('/admin/notifications/mark-all-read');
  }

  /**
   * Delete a notification
   */
  async deleteNotification(id: string) {
    await apiClient.delete(`/admin/notifications/${id}`);
  }

  /**
   * Delete all notifications
   */
  async deleteAllNotifications() {
    await apiClient.delete('/admin/notifications');
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount() {
    const response = await apiClient.get<{ unread: number }>(
      '/admin/notifications/unread/count'
    );
    return response.data.unread;
  }
}

export const notificationsService = new NotificationsService();
