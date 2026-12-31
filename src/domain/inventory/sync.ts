
export type SyncStatus =
  | 'pending'
  | 'syncing'
  | 'synced'
  | 'conflict'
  | 'failed';

export type SyncEntityType =
  | 'catalog-item'
  | 'catalog-customization'
  | 'inventory-item'
  | 'equipment'
  | 'weapon-detail'
  | 'attire-detail'
  | 'rune-detail'
  | 'storage'
  | 'storage-operation'
  | 'quick-slots'
  | 'history'
  | 'transfer'
  | 'collectible'
  | 'collectible-history'
  | 'notification'
  | 'notification-settings';

export interface SyncMetadata {
  id: string;

  campaignId: string | null;
  hunterId: string | null;

  entityType: SyncEntityType;
  entityId: string;

  version: number;
  status: SyncStatus;

  createdAt: string;
  updatedAt: string;
  syncedAt: string | null;
  lastAttemptAt: string | null;
  nextRetryAt: string | null;

  updatedBy: string;
  deviceId: string;

  retryCount: number;
  lastError: string | null;
}

export interface SyncConflict {
  id: string;

  campaignId: string | null;  
  hunterId: string | null;

  entityType: SyncEntityType;
  entityId: string;

  localVersion: number;
  remoteVersion: number;

  localData: unknown;
  remoteData: unknown;

  detectedAt: string;
  detectedBy: string;
  deviceId: string;

  resolvedAt: string | null;
  resolvedBy: string | null;
  resolvedDeviceId: string | null;

  resolution: 'local' | 'remote' | 'manual' | null;
  resolvedData: unknown | null;
}

export interface SyncDevice {
  id: string;

  userId: string;
  deviceName: string;

  lastSyncAt: string | null;
  lastSeenAt: string;

  createdAt: string;
  updatedAt: string;
}
