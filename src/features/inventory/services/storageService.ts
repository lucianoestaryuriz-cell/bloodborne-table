import { db } from '../../../infrastructure/database/db';

import type {
  InventoryItem,
  StackableInventoryItem,
} from '../../../domain/inventory/inventory';

import type {
  StorageAccessLocation,
  StorageOperation,
} from '../../../domain/inventory/storage';

interface StorageOperationContext {
  performedBy: string;
  location: StorageAccessLocation;
  locationId: string;
}

function createOperation(
  item: InventoryItem,
  type: 'deposit' | 'withdraw',
  quantity: number,
  context: StorageOperationContext,
): StorageOperation {
  const operationId = crypto.randomUUID();

  return {
    id: operationId,
    campaignId: item.campaignId,
    hunterId: item.hunterId,
    inventoryItemId: item.id,
    type,
    quantity,
    location: context.location,
    locationId: context.locationId,
    performedBy: context.performedBy,
    performedAt: new Date().toISOString(),
    operationId,
  };
}

async function validateStorageAccess(
  campaignId: string | null,
  context: StorageOperationContext,
): Promise<boolean> {
  if (context.location === 'hunters-dream') {
    return true;
  }

  if (campaignId === null) {
    return false;
  }

  const rule = await db.storageAccessRules
    .where('[campaignId+locationId]')
    .equals([campaignId, context.locationId])
    .first();

  return rule?.authorized === true;
}

function validateQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

// DEPÓSITO

export async function depositItem(
  inventoryItemId: string,
  quantity: number,
  context: StorageOperationContext,
): Promise<boolean> {
  if (!validateQuantity(quantity)) {
    return false;
  }

  return db.transaction(
    'rw',
    db.inventoryItems,
    db.storageOperations,
    db.inventoryHistory,
    db.storageAccessRules,
    async () => {
      const item = await db.inventoryItems.get(inventoryItemId);

      if (!item || item.deleted) {
        return false;
      }

      const authorized = await validateStorageAccess(
        item.campaignId,
        context,
      );

      if (!authorized) {
        return false;
      }

      if (item.kind === 'individual') {
        if (quantity !== 1 || item.location !== 'carried') {
          return false;
        }

        const updated: InventoryItem = {
          ...item,
          location: 'stored',
          version: item.version + 1,
          updatedAt: new Date().toISOString(),
          updatedBy: context.performedBy,
        };

        await db.inventoryItems.put(updated);
      } else {
        if (quantity > item.carriedQuantity) {
          return false;
        }

        const updated: StackableInventoryItem = {
          ...item,
          carriedQuantity: item.carriedQuantity - quantity,
          storedQuantity: item.storedQuantity + quantity,
          version: item.version + 1,
          updatedAt: new Date().toISOString(),
          updatedBy: context.performedBy,
        };

        await db.inventoryItems.put(updated);
      }

      const operation = createOperation(
        item,
        'deposit',
        quantity,
        context,
      );

      await db.storageOperations.add(operation);

      await db.inventoryHistory.add({
        id: crypto.randomUUID(),
        campaignId: item.campaignId,
        hunterId: item.hunterId,
        inventoryItemId: item.id,
        catalogItemId: item.catalogItemId,
        itemName: item.name,
        itemCategory: item.category,
        event: 'storage-deposit',
        quantity,
        performedBy: context.performedBy,
        performedAt: operation.performedAt,
        note: null,
        relatedHunterId: null,
        relatedOperationId: operation.id,
        version: item.version + 1,
        deviceId: item.deviceId,
      });

      return true;
    },
  );
}

// RETIRADA

export async function withdrawItem(
  inventoryItemId: string,
  quantity: number,
  context: StorageOperationContext,
): Promise<boolean> {
  if (!validateQuantity(quantity)) {
    return false;
  }

  return db.transaction(
    'rw',
    db.inventoryItems,
    db.storageOperations,
    db.inventoryHistory,
    db.storageAccessRules,
    async () => {
      const item = await db.inventoryItems.get(inventoryItemId);

      if (!item || item.deleted) {
        return false;
      }

      const authorized = await validateStorageAccess(
        item.campaignId,
        context,
      );

      if (!authorized) {
        return false;
      }

      if (item.kind === 'individual') {
        if (quantity !== 1 || item.location !== 'stored') {
          return false;
        }

        const updated: InventoryItem = {
          ...item,
          location: 'carried',
          version: item.version + 1,
          updatedAt: new Date().toISOString(),
          updatedBy: context.performedBy,
        };

        await db.inventoryItems.put(updated);
      } else {
        if (quantity > item.storedQuantity) {
          return false;
        }

        const newCarriedQuantity = item.carriedQuantity + quantity;

        if (
          item.carryLimit !== null &&
          newCarriedQuantity > item.carryLimit
        ) {
          return false;
        }

        const updated: StackableInventoryItem = {
          ...item,
          carriedQuantity: newCarriedQuantity,
          storedQuantity: item.storedQuantity - quantity,
          version: item.version + 1,
          updatedAt: new Date().toISOString(),
          updatedBy: context.performedBy,
        };

        await db.inventoryItems.put(updated);
      }

      const operation = createOperation(
        item,
        'withdraw',
        quantity,
        context,
      );

      await db.storageOperations.add(operation);

      await db.inventoryHistory.add({
        id: crypto.randomUUID(),
        campaignId: item.campaignId,
        hunterId: item.hunterId,
        inventoryItemId: item.id,
        catalogItemId: item.catalogItemId,
        itemName: item.name,
        itemCategory: item.category,
        event: 'storage-withdraw',
        quantity,
        performedBy: context.performedBy,
        performedAt: operation.performedAt,
        note: null,
        relatedHunterId: null,
        relatedOperationId: operation.id,
        version: item.version + 1,
        deviceId: item.deviceId,
      });

      return true;
    },
  );
}

// CONSULTA DAS OPERAÇÕES

export async function listStorageOperations(
  campaignId: string | null,
  hunterId: string,
): Promise<StorageOperation[]> {
  const hunterOperations = await db.storageOperations
    .where('hunterId')
    .equals(hunterId)
    .toArray();

  return hunterOperations.filter(
    operation => operation.campaignId === campaignId,
  );
}