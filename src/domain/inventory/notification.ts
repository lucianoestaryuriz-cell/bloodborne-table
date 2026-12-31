
export type NotificationCenter =
  | 'inventory'
  | 'campaign'
  | 'combat';

export type NotificationPriority =
  | 'common'
  | 'important';

export type InventoryNotificationType =
  | 'item-used'
  | 'item-consumed'
  | 'inventory-modified'
  | 'transfer-requested'
  | 'transfer-approved'
  | 'transfer-rejected'
  | 'collectible-collected'
  | 'low-quantity'
  | 'sync-conflict'
  | 'sync-failure';

export type NotificationSyncStatus =
  | 'pending'
  | 'synced'
  | 'failed';

export interface InventoryNotification {
  id: string;

  campaignId: string | null;
  hunterId: string | null;
  userId: string;

  center: NotificationCenter;
  type: InventoryNotificationType;
  priority: NotificationPriority;

  title: string;
  message: string;

  relatedItemId: string | null;
  relatedOperationId: string | null;

  createdAt: string;
  expiresAt: string;

  viewedAt: string | null;

  syncStatus: NotificationSyncStatus;

  version: number;
  updatedAt: string;
  deviceId: string;
}

export interface NotificationSoundSettings {
  userId: string;

  commonEnabled: boolean;
  importantEnabled: boolean;

  commonSound: string;
  importantSound: string;

  updatedAt: string;
  deviceId: string;
}
