import api from './api';

export interface PartnerNotification {
  id: string;
  partnerId: string;
  type: 'prospect' | 'subscription' | 'payment' | 'system' | 'message';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  data?: Record<string, any>;
  createdAt: string;
  readAt?: string;
}

export interface PartnerNotificationsResponse {
  data: PartnerNotification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unread: number;
  };
}

export const partnerNotificationsService = {
  /**
   * Get all notifications for the current partner
   */
  getNotifications: (params: { page?: number; limit?: number }) =>
    api.get('/partenaire/notifications', { params }),

  /**
   * Get a specific notification
   */
  getNotification: (id: string) =>
    api.get(`/partenaire/notifications/${id}`),

  /**
   * Mark a notification as read
   */
  markAsRead: (id: string) =>
    api.patch(`/partenaire/notifications/${id}/read`),

  /**
   * Mark all notifications as read
   */
  markAllAsRead: () =>
    api.patch('/partenaire/notifications/mark-all-read'),

  /**
   * Get unread count
   */
  getUnreadCount: () =>
    api.get('/partenaire/notifications/unread/count'),

  /**
   * Delete a notification
   */
  deleteNotification: (id: string) =>
    api.delete(`/partenaire/notifications/${id}`),

  /**
   * Delete all notifications
   */
  deleteAllNotifications: () =>
    api.delete('/partenaire/notifications'),
};
