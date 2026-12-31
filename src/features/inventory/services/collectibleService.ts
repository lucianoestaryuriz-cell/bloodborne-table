
import type {
  MapCollectible,
  MapCollectibleHistory,
} from '../../../domain/inventory/collectible';

import { db } from '../../../infrastructure/database/db';

interface CollectibleContext {
  campaignId: string;
  userId: string;
  hunterId: string;
  deviceId: string;
}

interface CreateCollectibleInput {
  mapId: string;
  markerId: string;
  catalogItemId: string;
  quantity: number;
}

const createId = () => crypto.randomUUID();

const now = () => new Date().toISOString();

function validateQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('A quantidade precisa ser um inteiro positivo.');
  }
}

export async function createCollectible(
  input: CreateCollectibleInput,
  context: CollectibleContext,
): Promise<MapCollectible> {
  validateQuantity(input.quantity);

  const existing = await db.mapCollectibles
    .where('[campaignId+mapId]')
    .equals([context.campaignId, input.mapId])
    .toArray();

  if (existing.some((item) => item.markerId === input.markerId)) {
    throw new Error('Já existe um colecionável neste marcador.');
  }

  const timestamp = now();

  const collectible: MapCollectible = {
    id: createId(),
    campaignId: context.campaignId,
    mapId: input.mapId,
    markerId: input.markerId,
    catalogItemId: input.catalogItemId,
    quantity: input.quantity,
    status: 'unavailable',
    authorizedBy: null,
    authorizedAt: null,
    collectedByHunterId: null,
    collectedByUserId: null,
    collectedAt: null,
    version: 1,
    updatedAt: timestamp,
    updatedBy: context.userId,
    deviceId: context.deviceId,
  };

  await db.mapCollectibles.add(collectible);

  return collectible;
}

export async function getCollectible(
  collectibleId: string,
): Promise<MapCollectible | undefined> {
  return db.mapCollectibles.get(collectibleId);
}

export async function listMapCollectibles(
  campaignId: string,
  mapId: string,
  status?: MapCollectible['status'],
): Promise<MapCollectible[]> {
  const collectibles = await db.mapCollectibles
    .where('[campaignId+mapId]')
    .equals([campaignId, mapId])
    .toArray();

  return collectibles
    .filter(
      (collectible) =>
        !status || collectible.status === status,
    )
    .sort((a, b) => a.markerId.localeCompare(b.markerId));
}

export async function authorizeCollectible(
  collectibleId: string,
  context: CollectibleContext,
): Promise<MapCollectible> {
  return db.transaction(
    'rw',
    db.mapCollectibles,
    async () => {
      const collectible = await db.mapCollectibles.get(collectibleId);

      if (
        !collectible ||
        collectible.campaignId !== context.campaignId
      ) {
        throw new Error('Colecionável não encontrado.');
      }

      if (collectible.status === 'collected') {
        throw new Error('Este colecionável já foi coletado.');
      }

      if (collectible.status === 'available') {
        throw new Error('Este colecionável já está disponível.');
      }

      const timestamp = now();

      collectible.status = 'available';
      collectible.authorizedBy = context.userId;
      collectible.authorizedAt = timestamp;
      collectible.updatedAt = timestamp;
      collectible.updatedBy = context.userId;
      collectible.deviceId = context.deviceId;
      collectible.version += 1;

      await db.mapCollectibles.put(collectible);

      return collectible;
    },
  );
}

export async function collectMapCollectible(
  collectibleId: string,
  context: CollectibleContext,
): Promise<{
  collectible: MapCollectible;
  history: MapCollectibleHistory;
}> {
  return db.transaction(
    'rw',
    db.mapCollectibles,
    db.mapCollectibleHistory,
    async () => {
      const collectible = await db.mapCollectibles.get(collectibleId);

      if (
        !collectible ||
        collectible.campaignId !== context.campaignId
      ) {
        throw new Error('Colecionável não encontrado.');
      }

      if (collectible.status !== 'available') {
        throw new Error('Este colecionável não está disponível para coleta.');
      }

      const timestamp = now();
      const operationId = createId();

      const catalogItem = await db.catalogItems.get(
        collectible.catalogItemId,
      );

      if (!catalogItem) {
        throw new Error('O item associado ao colecionável não existe.');
      }

      const history: MapCollectibleHistory = {
        id: createId(),
        collectibleId: collectible.id,
        campaignId: collectible.campaignId,
        mapId: collectible.mapId,
        hunterId: context.hunterId,
        userId: context.userId,
        catalogItemId: collectible.catalogItemId,
        itemName: catalogItem.name,
        quantity: collectible.quantity,
        collectedAt: timestamp,
        operationId,
        deviceId: context.deviceId,
      };

      collectible.status = 'collected';
      collectible.collectedByHunterId = context.hunterId;
      collectible.collectedByUserId = context.userId;
      collectible.collectedAt = timestamp;
      collectible.updatedAt = timestamp;
      collectible.updatedBy = context.userId;
      collectible.deviceId = context.deviceId;
      collectible.version += 1;

      await db.mapCollectibleHistory.add(history);
      await db.mapCollectibles.put(collectible);

      return {
        collectible,
        history,
      };
    },
  );
}

export async function getCollectibleHistory(
  collectibleId: string,
): Promise<MapCollectibleHistory[]> {
  const history = await db.mapCollectibleHistory
    .where('collectibleId')
    .equals(collectibleId)
    .toArray();

  return history.sort(
    (a, b) =>
      new Date(b.collectedAt).getTime() -
      new Date(a.collectedAt).getTime(),
  );
}

export async function listHunterCollectibles(
  campaignId: string,
  hunterId: string,
): Promise<MapCollectibleHistory[]> {
  const history = await db.mapCollectibleHistory
    .where('[campaignId+hunterId]')
    .equals([campaignId, hunterId])
    .toArray();

  return history.sort(
    (a, b) =>
      new Date(b.collectedAt).getTime() -
      new Date(a.collectedAt).getTime(),
  );
}

export async function deleteCollectible(
  collectibleId: string,
  campaignId: string,
): Promise<void> {
  await db.transaction(
    'rw',
    db.mapCollectibles,
    async () => {
      const collectible = await db.mapCollectibles.get(collectibleId);

      if (!collectible || collectible.campaignId !== campaignId) {
        throw new Error('Colecionável não encontrado.');
      }

      if (collectible.status === 'collected') {
        throw new Error(
          'Não é possível excluir um colecionável que já foi coletado.',
        );
      }

      await db.mapCollectibles.delete(collectibleId);
    },
  );
}
