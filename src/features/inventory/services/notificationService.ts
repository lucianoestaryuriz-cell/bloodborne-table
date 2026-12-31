
import type {
  InventoryNotification,
  InventoryNotificationType,
  NotificationCenter,
  NotificationPriority,
  NotificationSoundSettings,
} from '../../../domain/inventory/notification';

import { db } from '../../../infrastructure/database/db';

interface NotificationContext {
  campaignId: string | null;
  userId: string;
  deviceId: string;
}

interface CreateNotificationInput {
  hunterId?: string | null;
  center: NotificationCenter;
  type: InventoryNotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  relatedItemId?: string | null;
  relatedOperationId?: string | null;
  expiresInHours?: number;
}

const createId = () => crypto.randomUUID();

export async function createNotification(
  input: CreateNotificationInput,
  context: NotificationContext,
): Promise<InventoryNotification> {
  if (!input.title.trim()) {
    throw new Error('O título da notificação não pode ficar vazio.');
  }

  if (!input.message.trim()) {
    throw new Error('A mensagem da notificação não pode ficar vazia.');
  }

  const now = new Date();
  const expiresInHours = input.expiresInHours ?? 72;

  if (!Number.isFinite(expiresInHours) || expiresInHours <= 0) {
    throw new Error('O prazo de expiração precisa ser positivo.');
  }

  const notification: InventoryNotification = {
    id: createId(),
    campaignId: context.campaignId,
    hunterId: input.hunterId ?? null,
    userId: context.userId,
    center: input.center,
    type: input.type,
    priority: input.priority,
    title: input.title.trim(),
    message: input.message.trim(),
    relatedItemId: input.relatedItemId ?? null,
    relatedOperationId: input.relatedOperationId ?? null,
    createdAt: now.toISOString(),
    expiresAt: new Date(
      now.getTime() + expiresInHours * 60 * 60 * 1000,
    ).toISOString(),
    viewedAt: null,
    syncStatus: 'pending',
    version: 1,
    updatedAt: now.toISOString(),
    deviceId: context.deviceId,
  };

  await db.inventoryNotifications.add(notification);

  return notification;
}

export async function getNotification(
  notificationId: string,
): Promise<InventoryNotification | undefined> {
  return db.inventoryNotifications.get(notificationId);
}

export async function listNotifications(
  userId: string,
  campaignId: string | null,
  options?: {
    center?: NotificationCenter;
    unreadOnly?: boolean;
    includeExpired?: boolean;
  },
): Promise<InventoryNotification[]> {
  const notifications = await db.inventoryNotifications
    .where('userId')
    .equals(userId)
    .toArray();

  const now = new Date().toISOString();

  return notifications
    .filter((notification) => {
      if (notification.campaignId !== campaignId) {
        return false;
      }

      if (options?.center && notification.center !== options.center) {
        return false;
      }

      if (options?.unreadOnly && notification.viewedAt !== null) {
        return false;
      }

      if (!options?.includeExpired && notification.expiresAt <= now) {
        return false;
      }

      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime(),
    );
}

export async function markNotificationAsViewed(
  notificationId: string,
  userId: string,
): Promise<InventoryNotification> {
  return db.transaction(
    'rw',
    db.inventoryNotifications,
    async () => {
      const notification = await db.inventoryNotifications.get(
        notificationId,
      );

      if (!notification || notification.userId !== userId) {
        throw new Error('Notificação não encontrada.');
      }

      if (notification.viewedAt !== null) {
        return notification;
      }

      const now = new Date().toISOString();

      notification.viewedAt = now;
      notification.updatedAt = now;
      notification.version += 1;

      await db.inventoryNotifications.put(notification);

      return notification;
    },
  );
}

export async function markAllNotificationsAsViewed(
  userId: string,
  campaignId: string | null,
): Promise<number> {
  return db.transaction(
    'rw',
    db.inventoryNotifications,
    async () => {
      const notifications = await db.inventoryNotifications
        .where('userId')
        .equals(userId)
        .toArray();

      const now = new Date().toISOString();

      const unread = notifications.filter(
        (notification) =>
          notification.campaignId === campaignId &&
          notification.viewedAt === null,
      );

      for (const notification of unread) {
        notification.viewedAt = now;
        notification.updatedAt = now;
        notification.version += 1;
      }

      await db.inventoryNotifications.bulkPut(unread);

      return unread.length;
    },
  );
}

export async function deleteNotification(
  notificationId: string,
  userId: string,
): Promise<void> {
  const notification = await db.inventoryNotifications.get(
    notificationId,
  );

  if (!notification || notification.userId !== userId) {
    throw new Error('Notificação não encontrada.');
  }

  await db.inventoryNotifications.delete(notificationId);
}

export async function deleteExpiredNotifications(
  campaignId: string | null,
): Promise<number> {
  return db.transaction(
    'rw',
    db.inventoryNotifications,
    async () => {
      const now = new Date().toISOString();

      const notifications = campaignId === null
        ? await db.inventoryNotifications.toArray()
        : await db.inventoryNotifications
            .where('campaignId')
            .equals(campaignId)
            .toArray();

      const expired = notifications.filter(
        (notification) =>
          notification.campaignId === campaignId &&
          notification.expiresAt <= now,
      );

      await db.inventoryNotifications.bulkDelete(
        expired.map((notification) => notification.id),
      );

      return expired.length;
    },
  );
}

export async function getNotificationSoundSettings(
  userId: string,
): Promise<NotificationSoundSettings | undefined> {
  return db.notificationSoundSettings.get(userId);
}

export async function saveNotificationSoundSettings(
  settings: NotificationSoundSettings,
): Promise<NotificationSoundSettings> {
  const updated: NotificationSoundSettings = {
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  await db.notificationSoundSettings.put(updated);

  return updated;
}

export async function getOrCreateNotificationSoundSettings(
  userId: string,
  deviceId: string,
): Promise<NotificationSoundSettings> {
  const existing = await db.notificationSoundSettings.get(userId);

  if (existing) {
    return existing;
  }

  const settings: NotificationSoundSettings = {
    userId,
    commonEnabled: true,
    importantEnabled: true,
    commonSound: 'default',
    importantSound: 'important',
    updatedAt: new Date().toISOString(),
    deviceId,
  };

  await db.notificationSoundSettings.add(settings);

  return settings;
}
