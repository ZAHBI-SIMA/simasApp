import api from './api';

export interface DistributeurNotification {
  id: string;
  distributeurId: string;
  type: 'subscription' | 'contract' | 'payment' | 'system' | 'message';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  data?: Record<string, any>;
  createdAt: string;
  readAt?: string;
}

export interface DistributeurNotificationsResponse {
  data: DistributeurNotification[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    unread: number;
  };
}

export const distributeurNotificationsService = {
  getNotifications: (params: { page?: number; limit?: number }) =>
    api.get('/distributeur/notifications', { params }),

  getNotification: (id: string) =>
    api.get(`/distributeur/notifications/${id}`),

  markAsRead: (id: string) =>
    api.patch(`/distributeur/notifications/${id}/read`),

  markAllAsRead: () =>
    api.patch('/distributeur/notifications/mark-all-read'),

  getUnreadCount: () =>
    api.get('/distributeur/notifications/unread/count'),

  deleteNotification: (id: string) =>
    api.delete(`/distributeur/notifications/${id}`),

  deleteAllNotifications: () =>
    api.delete('/distributeur/notifications'),
};
