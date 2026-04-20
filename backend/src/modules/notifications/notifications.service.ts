import { prisma } from '../../config/database';
import type { AdminNotification } from '@prisma/client';

export interface CreateNotificationInput {
  adminId: string;
  type: 'claim' | 'subscription' | 'user' | 'system' | 'message';
  title: string;
  message: string;
  link?: string;
  data?: Record<string, any>;
}

export interface UpdateNotificationInput {
  isRead?: boolean;
}

export class NotificationsService {
  /**
   * Create a new notification for an admin user
   */
  async createNotification(
    input: CreateNotificationInput
  ): Promise<AdminNotification> {
    const notification = await prisma.adminNotification.create({
      data: {
        adminId: input.adminId,
        type: input.type,
        title: input.title,
        message: input.message,
        link: input.link,
        data: input.data || null,
      },
    });

    return notification;
  }

  /**
   * Get all notifications for an admin user
   */
  async getNotifications(
    adminId: string,
    limit = 20,
    offset = 0
  ): Promise<{
    notifications: AdminNotification[];
    total: number;
    unread: number;
  }> {
    const [notifications, total, unread] = await Promise.all([
      prisma.adminNotification.findMany({
        where: { adminId },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.adminNotification.count({ where: { adminId } }),
      prisma.adminNotification.count({
        where: { adminId, isRead: false },
      }),
    ]);

    return { notifications, total, unread };
  }

  /**
   * Get a single notification by ID
   */
  async getNotification(id: string): Promise<AdminNotification | null> {
    return prisma.adminNotification.findUnique({
      where: { id },
    });
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(id: string): Promise<AdminNotification> {
    return prisma.adminNotification.update({
      where: { id },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  /**
   * Mark all notifications as read for an admin user
   */
  async markAllAsRead(adminId: string): Promise<void> {
    await prisma.adminNotification.updateMany({
      where: { adminId, isRead: false },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    });
  }

  /**
   * Delete a notification
   */
  async deleteNotification(id: string): Promise<void> {
    await prisma.adminNotification.delete({
      where: { id },
    });
  }

  /**
   * Delete all notifications for an admin user
   */
  async deleteAllNotifications(adminId: string): Promise<void> {
    await prisma.adminNotification.deleteMany({
      where: { adminId },
    });
  }

  /**
   * Get unread count for an admin user
   */
  async getUnreadCount(adminId: string): Promise<number> {
    return prisma.adminNotification.count({
      where: { adminId, isRead: false },
    });
  }

  /**
   * Broadcast notification to multiple admins
   */
  async broadcastNotification(
    adminIds: string[],
    input: Omit<CreateNotificationInput, 'adminId'>
  ): Promise<AdminNotification[]> {
    const notifications = await Promise.all(
      adminIds.map((adminId) =>
        this.createNotification({
          ...input,
          adminId,
        })
      )
    );

    return notifications;
  }
}

export const notificationsService = new NotificationsService();
