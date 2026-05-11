import { apiClient } from './api';
import type { AdminNotification, NotificationsResponse } from './notifications.service';

// Réexporte les types pour commodité
export type { AdminNotification };

class GestionnaireNotificationsService {
  async getNotifications(limit = 20, offset = 0): Promise<NotificationsResponse> {
    const response = await apiClient.get<NotificationsResponse>(
      '/gestionnaire/notifications',
      { params: { limit, offset } },
    );
    return response.data;
  }

  async markAsRead(id: string): Promise<AdminNotification> {
    const response = await apiClient.patch<AdminNotification>(
      `/gestionnaire/notifications/${id}/read`,
    );
    return response.data;
  }

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/gestionnaire/notifications/mark-all-read');
  }

  async deleteNotification(id: string): Promise<void> {
    await apiClient.delete(`/gestionnaire/notifications/${id}`);
  }

  async deleteAllNotifications(): Promise<void> {
    await apiClient.delete('/gestionnaire/notifications');
  }

  async getUnreadCount(): Promise<number> {
    const response = await apiClient.get<{ unread: number }>(
      '/gestionnaire/notifications/unread/count',
    );
    return response.data.unread;
  }
}

export const gestionnaireNotificationsService = new GestionnaireNotificationsService();
