import type {
  InventoryItem,
  InventoryItemMetadata,
} from '../../../domain/inventory/inventory';

import type {
  InventoryHistoryEntry,
  InventoryHistoryEvent,
} from '../../../domain/inventory/history';

import { db } from '../../../infrastructure/database/db';

type InventoryUpdate = Partial<
  Pick<
    InventoryItemMetadata,
    | 'name'
    | 'description'
    | 'category'
    | 'subcategory'
    | 'availability'
    | 'missionIds'
  >
>;

interface InventoryOperationContext {
  performedBy: string;
  deviceId: string;
  note?: string | null;
}

function createHistoryEntry(
  item: InventoryItem,
  event: InventoryHistoryEvent,
  quantity: number,
  context: InventoryOperationContext,
): InventoryHistoryEntry {
  return {
    id: crypto.randomUUID(),

    campaignId: item.campaignId,
    hunterId: item.hunterId,

    inventoryItemId: item.id,
    catalogItemId: item.catalogItemId,

    itemName: item.name,
    itemCategory: item.category,

    event,
    quantity,

    performedBy: context.performedBy,
    performedAt: new Date().toISOString(),

    note: context.note ?? null,

    relatedHunterId: null,
    relatedOperationId: null,

    version: item.version,
    deviceId: context.deviceId,
  };
}

function getItemQuantity(item: InventoryItem): number {
  return item.kind === 'stackable' ? item.quantity : 1;
}

// CONSULTA

export async function getInventoryItem(
  id: string,
): Promise<InventoryItem | undefined> {
  return db.inventoryItems.get(id);
}

export async function listHunterInventory(
  campaignId: string | null,
  hunterId: string,
): Promise<InventoryItem[]> {
  const hunterItems = await db.inventoryItems
    .where('hunterId')
    .equals(hunterId)
    .toArray();

  return hunterItems.filter(
    item =>
      item.campaignId === campaignId &&
      !item.deleted,
  );
}

// AQUISIÇÃO

export async function acquireInventoryItem(
  item: InventoryItem,
  context: InventoryOperationContext,
): Promise<string> {
  const history = createHistoryEntry(
    item,
    'acquisition',
    getItemQuantity(item),
    context,
  );

  await db.transaction(
    'rw',
    db.inventoryItems,
    db.inventoryHistory,
    async () => {
      await db.inventoryItems.add(item);
      await db.inventoryHistory.add(history);
    },
  );

  return item.id;
}

// ATUALIZAÇÃO

export async function updateInventoryItem(
  id: string,
  changes: InventoryUpdate,
  context: InventoryOperationContext,
): Promise<boolean> {
  return db.transaction(
    'rw',
    db.inventoryItems,
    db.inventoryHistory,
    async () => {
      const existing = await db.inventoryItems.get(id);

      if (!existing || existing.deleted) {
        return false;
      }

      const updated: InventoryItem = {
        ...existing,
        ...changes,
        id: existing.id,
        campaignId: existing.campaignId,
        hunterId: existing.hunterId,
        catalogItemId: existing.catalogItemId,
        version: existing.version + 1,
        updatedAt: new Date().toISOString(),
        updatedBy: context.performedBy,
        deviceId: context.deviceId,
      };

      await db.inventoryItems.put(updated);

      return true;
    },
  );
}

// REMOÇÃO LÓGICA

export async function removeInventoryItem(
  id: string,
  context: InventoryOperationContext,
  event: 'discard' | 'master-removal' | 'mission-removal',
): Promise<boolean> {
  return db.transaction(
    'rw',
    db.inventoryItems,
    db.inventoryHistory,
    async () => {
      const existing = await db.inventoryItems.get(id);

      if (!existing || existing.deleted) {
        return false;
      }

      const updated: InventoryItem = {
        ...existing,
        version: existing.version + 1,
        updatedAt: new Date().toISOString(),
        updatedBy: context.performedBy,
        deviceId: context.deviceId,
        deleted: true,
        deletedAt: new Date().toISOString(),
        deletedBy: context.performedBy,
        deletionReason: context.note ?? null,
      };

      const history = createHistoryEntry(
        updated,
        event,
        getItemQuantity(existing),
        context,
      );

      await db.inventoryItems.put(updated);
      await db.inventoryHistory.add(history);

      return true;
    },
  );
}

// CONSULTA DO HISTÓRICO

export async function listInventoryHistory(
  campaignId: string | null,
  hunterId: string,
): Promise<InventoryHistoryEntry[]> {
  const hunterHistory = await db.inventoryHistory
    .where('hunterId')
    .equals(hunterId)
    .toArray();

  return hunterHistory.filter(
    entry => entry.campaignId === campaignId,
  );
}