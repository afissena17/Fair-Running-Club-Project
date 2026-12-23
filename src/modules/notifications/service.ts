import { prisma } from '@/lib/db';
import { AppError } from '@/lib/errors';

export async function listNotifications(userId: number, unreadOnly = false) {
  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: {
        userId,
        ...(unreadOnly ? { isRead: false } : {}),
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.notification.count({
      where: { userId, isRead: false },
    }),
  ]);

  return {
    notifications: notifications.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      relatedEntityType: n.relatedEntityType,
      relatedEntityId: n.relatedEntityId,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
    })),
    unreadCount,
  };
}

export async function markNotificationRead(notificationId: number, userId: number) {
  const existing = await prisma.notification.findUnique({
    where: { id: notificationId },
    select: { id: true, userId: true, isRead: true },
  });
  if (!existing) {
    throw new AppError(404, 'NOT_FOUND', 'Notifikasi tidak ditemukan.');
  }
  // Strict per-user ownership (even Coach cannot mark another user's notification)
  if (existing.userId !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'Anda tidak memiliki izin mengakses notifikasi milik pengguna lain.');
  }

  return prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true },
    select: { id: true, isRead: true },
  });
}

export async function markAllNotificationsRead(userId: number) {
  const res = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true },
  });
  return { updatedCount: res.count };
}
