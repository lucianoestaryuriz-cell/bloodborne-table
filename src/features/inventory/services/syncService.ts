
import type {
  SyncConflict,
  SyncDevice,
  SyncEntityType,
  SyncMetadata,
  SyncStatus,
} from '../../../domain/inventory/sync';

import { db } from '../../../infrastructure/database/db';

interface SyncContext {
  campaignId: string | null;
  hunterId?: string | null;
  userId: string;
  deviceId: string;
}

interface RegisterSyncInput {
  entityType: SyncEntityType;
  entityId: string;
  version: number;
}

interface CreateConflictInput {
  entityType: SyncEntityType;
  entityId: string;
  localVersion: number;
  remoteVersion: number;
  localData: unknown;
  remoteData: unknown;
}

interface ResolveConflictInput {
  resolution: 'local' | 'remote' | 'manual';
  resolvedData: unknown;
}

const createId = () => crypto.randomUUID();

const now = () => new Date().toISOString();

function validateVersion(version: number): void {
  if (!Number.isInteger(version) || version < 1) {
    throw new Error('A versão precisa ser um número inteiro positivo.');
  }
}

async function findSyncMetadata(
  campaignId: string | null,
  entityType: SyncEntityType,
  entityId: string,
): Promise<SyncMetadata | undefined> {
  const records =
    campaignId === null
      ? await db.syncMetadata.toArray()
      : await db.syncMetadata
          .where('[campaignId+entityType+entityId]')
          .equals([campaignId, entityType, entityId])
          .toArray();

  return records.find(
    (record) =>
      record.campaignId === campaignId &&
      record.entityType === entityType &&
      record.entityId === entityId,
  );
}

export async function registerSync(
  input: RegisterSyncInput,
  context: SyncContext,
): Promise<SyncMetadata> {
  validateVersion(input.version);

  const timestamp = now();

  const existing = await findSyncMetadata(
    context.campaignId,
    input.entityType,
    input.entityId,
  );

  if (existing) {
    existing.version = input.version;
    existing.status = 'pending';
    existing.updatedAt = timestamp;
    existing.updatedBy = context.userId;
    existing.deviceId = context.deviceId;
    existing.lastError = null;
    existing.nextRetryAt = null;

    await db.syncMetadata.put(existing);

    return existing;
  }

  const metadata: SyncMetadata = {
    id: createId(),
    campaignId: context.campaignId,
    hunterId: context.hunterId ?? null,
    entityType: input.entityType,
    entityId: input.entityId,
    version: input.version,
    status: 'pending',
    createdAt: timestamp,
    updatedAt: timestamp,
    syncedAt: null,
    lastAttemptAt: null,
    nextRetryAt: null,
    updatedBy: context.userId,
    deviceId: context.deviceId,
    retryCount: 0,
    lastError: null,
  };

  await db.syncMetadata.add(metadata);

  return metadata;
}

export async function getSyncMetadata(
  metadataId: string,
): Promise<SyncMetadata | undefined> {
  return db.syncMetadata.get(metadataId);
}

export async function getEntitySyncMetadata(
  campaignId: string | null,
  entityType: SyncEntityType,
  entityId: string,
): Promise<SyncMetadata | undefined> {
  return findSyncMetadata(campaignId, entityType, entityId);
}

export async function listSyncMetadata(
  campaignId: string | null,
  options?: {
    status?: SyncStatus;
    entityType?: SyncEntityType;
    hunterId?: string;
  },
): Promise<SyncMetadata[]> {
  const allRecords =
    campaignId === null
      ? await db.syncMetadata.toArray()
      : await db.syncMetadata
          .where('campaignId')
          .equals(campaignId)
          .toArray();

  return allRecords
    .filter((record) => {
      if (record.campaignId !== campaignId) {
        return false;
      }

      if (options?.status && record.status !== options.status) {
        return false;
      }

      if (
        options?.entityType &&
        record.entityType !== options.entityType
      ) {
        return false;
      }

      if (
        options?.hunterId &&
        record.hunterId !== options.hunterId
      ) {
        return false;
      }

      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime(),
    );
}

export async function listPendingSync(
  campaignId: string | null,
): Promise<SyncMetadata[]> {
  const timestamp = now();

  const records =
    campaignId === null
      ? await db.syncMetadata.toArray()
      : await db.syncMetadata
          .where('[campaignId+status]')
          .equals([campaignId, 'pending'])
          .toArray();

  return records
    .filter(
      (record) =>
        record.campaignId === campaignId &&
        record.status === 'pending' &&
        (record.nextRetryAt === null ||
          record.nextRetryAt <= timestamp),
    )
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime(),
    );
}

export async function markSyncing(
  metadataId: string,
): Promise<SyncMetadata> {
  return db.transaction(
    'rw',
    db.syncMetadata,
    async () => {
      const metadata = await db.syncMetadata.get(metadataId);

      if (!metadata) {
        throw new Error('Registro de sincronização não encontrado.');
      }

      metadata.status = 'syncing';
      metadata.lastAttemptAt = now();
      metadata.updatedAt = now();

      await db.syncMetadata.put(metadata);

      return metadata;
    },
  );
}

export async function markSyncAsCompleted(
  metadataId: string,
): Promise<SyncMetadata> {
  return db.transaction(
    'rw',
    db.syncMetadata,
    async () => {
      const metadata = await db.syncMetadata.get(metadataId);

      if (!metadata) {
        throw new Error('Registro de sincronização não encontrado.');
      }

      const timestamp = now();

      metadata.status = 'synced';
      metadata.syncedAt = timestamp;
      metadata.updatedAt = timestamp;
      metadata.nextRetryAt = null;
      metadata.lastError = null;
      metadata.retryCount = 0;

      await db.syncMetadata.put(metadata);

      return metadata;
    },
  );
}

export async function markSyncAsFailed(
  metadataId: string,
  error: string,
  retryDelayMinutes = 5,
): Promise<SyncMetadata> {
  if (!Number.isFinite(retryDelayMinutes) || retryDelayMinutes < 0) {
    throw new Error('O intervalo de repetição é inválido.');
  }

  return db.transaction(
    'rw',
    db.syncMetadata,
    async () => {
      const metadata = await db.syncMetadata.get(metadataId);

      if (!metadata) {
        throw new Error('Registro de sincronização não encontrado.');
      }

      const timestamp = now();

      metadata.retryCount += 1;
      metadata.status = 'failed';
      metadata.lastError = error;
      metadata.updatedAt = timestamp;
      metadata.nextRetryAt = new Date(
        Date.now() + retryDelayMinutes * 60 * 1000,
      ).toISOString();

      await db.syncMetadata.put(metadata);

      return metadata;
    },
  );
}

export async function createSyncConflict(
  input: CreateConflictInput,
  context: SyncContext,
): Promise<SyncConflict> {
  validateVersion(input.localVersion);
  validateVersion(input.remoteVersion);

  const conflict: SyncConflict = {
    id: createId(),
    campaignId: context.campaignId,
    hunterId: context.hunterId ?? null,
    entityType: input.entityType,
    entityId: input.entityId,
    localVersion: input.localVersion,
    remoteVersion: input.remoteVersion,
    localData: input.localData,
    remoteData: input.remoteData,
    detectedAt: now(),
    detectedBy: context.userId,
    deviceId: context.deviceId,
    resolvedAt: null,
    resolvedBy: null,
    resolvedDeviceId: null,
    resolution: null,
    resolvedData: null,
  };

  await db.transaction(
    'rw',
    db.syncConflicts,
    db.syncMetadata,
    async () => {
      await db.syncConflicts.add(conflict);

      const metadata = await findSyncMetadata(
        context.campaignId,
        input.entityType,
        input.entityId,
      );

      if (metadata) {
        metadata.status = 'conflict';
        metadata.updatedAt = now();
        metadata.lastError = 'Conflito de sincronização detectado.';

        await db.syncMetadata.put(metadata);
      }
    },
  );

  return conflict;
}

export async function getSyncConflict(
  conflictId: string,
): Promise<SyncConflict | undefined> {
  return db.syncConflicts.get(conflictId);
}

export async function listSyncConflicts(
  campaignId: string | null,
  unresolvedOnly = true,
): Promise<SyncConflict[]> {
  const records =
    campaignId === null
      ? await db.syncConflicts.toArray()
      : await db.syncConflicts
          .where('campaignId')
          .equals(campaignId)
          .toArray();

  return records
    .filter(
      (conflict) =>
        conflict.campaignId === campaignId &&
        (!unresolvedOnly || conflict.resolvedAt === null),
    )
    .sort(
      (a, b) =>
        new Date(b.detectedAt).getTime() -
        new Date(a.detectedAt).getTime(),
    );
}

export async function resolveSyncConflict(
  conflictId: string,
  input: ResolveConflictInput,
  context: SyncContext,
): Promise<SyncConflict> {
  return db.transaction(
    'rw',
    db.syncConflicts,
    db.syncMetadata,
    async () => {
      const conflict = await db.syncConflicts.get(conflictId);

      if (!conflict || conflict.campaignId !== context.campaignId) {
        throw new Error('Conflito de sincronização não encontrado.');
      }

      if (conflict.resolvedAt !== null) {
        throw new Error('Este conflito já foi resolvido.');
      }

      const timestamp = now();

      conflict.resolution = input.resolution;
      conflict.resolvedData = input.resolvedData;
      conflict.resolvedAt = timestamp;
      conflict.resolvedBy = context.userId;
      conflict.resolvedDeviceId = context.deviceId;

      await db.syncConflicts.put(conflict);

      const metadata = await findSyncMetadata(
        conflict.campaignId,
        conflict.entityType,
        conflict.entityId,
      );

      if (metadata) {
        metadata.status = 'pending';
        metadata.updatedAt = timestamp;
        metadata.updatedBy = context.userId;
        metadata.deviceId = context.deviceId;
        metadata.lastError = null;
        metadata.nextRetryAt = null;

        await db.syncMetadata.put(metadata);
      }

      return conflict;
    },
  );
}

export async function registerSyncDevice(
  userId: string,
  deviceName: string,
): Promise<SyncDevice> {
  if (!deviceName.trim()) {
    throw new Error('O nome do dispositivo não pode ficar vazio.');
  }

  const timestamp = now();

  const device: SyncDevice = {
    id: createId(),
    userId,
    deviceName: deviceName.trim(),
    lastSyncAt: null,
    lastSeenAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await db.syncDevices.add(device);

  return device;
}

export async function updateSyncDeviceActivity(
  deviceId: string,
): Promise<SyncDevice> {
  return db.transaction(
    'rw',
    db.syncDevices,
    async () => {
      const device = await db.syncDevices.get(deviceId);

      if (!device) {
        throw new Error('Dispositivo não encontrado.');
      }

      device.lastSeenAt = now();
      device.updatedAt = device.lastSeenAt;

      await db.syncDevices.put(device);

      return device;
    },
  );
}

export async function markDeviceSyncCompleted(
  deviceId: string,
): Promise<SyncDevice> {
  return db.transaction(
    'rw',
    db.syncDevices,
    async () => {
      const device = await db.syncDevices.get(deviceId);

      if (!device) {
        throw new Error('Dispositivo não encontrado.');
      }

      const timestamp = now();

      device.lastSyncAt = timestamp;
      device.lastSeenAt = timestamp;
      device.updatedAt = timestamp;

      await db.syncDevices.put(device);

      return device;
    },
  );
}

export async function listUserSyncDevices(
  userId: string,
): Promise<SyncDevice[]> {
  const devices = await db.syncDevices
    .where('userId')
    .equals(userId)
    .toArray();

  return devices.sort(
    (a, b) =>
      new Date(b.lastSeenAt).getTime() -
      new Date(a.lastSeenAt).getTime(),
  );
}

export async function deleteSyncDevice(
  deviceId: string,
  userId: string,
): Promise<void> {
  const device = await db.syncDevices.get(deviceId);

  if (!device || device.userId !== userId) {
    throw new Error('Dispositivo não encontrado.');
  }

  await db.syncDevices.delete(deviceId);
}
