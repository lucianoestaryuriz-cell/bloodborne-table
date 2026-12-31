
import type {
  InventoryTransfer,
} from '../../../domain/inventory/transfer';

import type { InventoryHistoryEntry } from '../../../domain/inventory/history';

import type {
  InventoryItem,
  StackableInventoryItem,
} from '../../../domain/inventory/inventory';

import { db } from '../../../infrastructure/database/db';

interface TransferContext {
  campaignId: string;
  performedBy: string;
  deviceId: string;
}

const createId = () => crypto.randomUUID();

function validateQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('A quantidade precisa ser um inteiro positivo.');
  }
}

function createHistoryEntry(
  transfer: InventoryTransfer,
  hunterId: string,
  event: 'transfer-sent' | 'transfer-received',
  context: TransferContext,
): InventoryHistoryEntry {
  return {
    id: createId(),
    campaignId: transfer.campaignId,
    hunterId,
    inventoryItemId: transfer.inventoryItemId,
    catalogItemId: transfer.catalogItemId,
    itemName: '',
    itemCategory: '',
    event,
    quantity: transfer.quantity,
    performedBy: context.performedBy,
    performedAt: new Date().toISOString(),
    note: null,
    relatedHunterId:
      event === 'transfer-sent'
        ? transfer.targetHunterId
        : transfer.sourceHunterId,
    relatedOperationId: transfer.operationId,
    version: 1,
    deviceId: context.deviceId,
  };
}

function createTransfer(
  sourceHunterId: string,
  targetHunterId: string,
  item: InventoryItem,
  quantity: number,
  context: TransferContext,
): InventoryTransfer {
  const now = new Date().toISOString();

  return {
    id: createId(),
    campaignId: context.campaignId,
    sourceHunterId,
    targetHunterId,
    inventoryItemId: item.id,
    catalogItemId: item.catalogItemId,
    quantity,
    status: 'pending',
    requestedBy: context.performedBy,
    requestedAt: now,
    reviewedBy: null,
    reviewedAt: null,
    reviewNote: null,
    cancelledBy: null,
    cancelledAt: null,
    failureReason: null,
    operationId: null,
    version: 1,
    updatedAt: now,
    updatedBy: context.performedBy,
    deviceId: context.deviceId,
  };
}

export async function requestInventoryTransfer(
  sourceHunterId: string,
  targetHunterId: string,
  inventoryItemId: string,
  quantity: number,
  context: TransferContext,
): Promise<InventoryTransfer> {
  validateQuantity(quantity);

  if (sourceHunterId === targetHunterId) {
    throw new Error('Não é possível transferir para o mesmo caçador.');
  }

  return db.transaction(
    'rw',
    db.inventoryItems,
    db.inventoryTransfers,
    async () => {
      const item = await db.inventoryItems.get(inventoryItemId);

      if (
        !item ||
        item.deleted ||
        item.campaignId !== context.campaignId ||
        item.hunterId !== sourceHunterId
      ) {
        throw new Error('Item não encontrado no inventário de origem.');
      }

      if (item.kind === 'stackable') {
        const stackable = item as StackableInventoryItem;

        if (stackable.carriedQuantity < quantity) {
          throw new Error('Quantidade disponível insuficiente.');
        }
      } else if (quantity !== 1) {
        throw new Error('Itens individuais só podem ser transferidos um por vez.');
      }

      const transfer = createTransfer(
        sourceHunterId,
        targetHunterId,
        item,
        quantity,
        context,
      );

      await db.inventoryTransfers.add(transfer);

      return transfer;
    },
  );
}

export async function approveInventoryTransfer(
  transferId: string,
  context: TransferContext,
  reviewNote: string | null = null,
): Promise<InventoryTransfer> {
  return db.transaction(
    'rw',
    db.inventoryItems,
    db.inventoryTransfers,
    db.inventoryHistory,
    async () => {
      const transfer = await db.inventoryTransfers.get(transferId);

      if (
        !transfer ||
        transfer.campaignId !== context.campaignId
      ) {
        throw new Error('Transferência não encontrada.');
      }

      if (transfer.status !== 'pending') {
        throw new Error('Esta transferência não está pendente.');
      }

      const sourceItem = await db.inventoryItems.get(
        transfer.inventoryItemId,
      );

      if (
        !sourceItem ||
        sourceItem.deleted ||
        sourceItem.hunterId !== transfer.sourceHunterId
      ) {
        throw new Error('Item de origem indisponível.');
      }

      const now = new Date().toISOString();

      let receivedItemId = sourceItem.id;

      if (sourceItem.kind === 'stackable') {
        const source = sourceItem as StackableInventoryItem;

        if (source.carriedQuantity < transfer.quantity) {
          throw new Error('Quantidade disponível insuficiente.');
        }

        source.quantity -= transfer.quantity;
        source.carriedQuantity -= transfer.quantity;

        if (source.quantity === 0) {
          source.deleted = true;
          source.deletedAt = now;
          source.deletedBy = context.performedBy;
          source.deletionReason = 'Transferência concluída';
        }

        source.version += 1;
        source.updatedAt = now;
        source.updatedBy = context.performedBy;

        await db.inventoryItems.put(source);

        const targetItems = await db.inventoryItems
          .where('[campaignId+hunterId]')
          .equals([transfer.campaignId, transfer.targetHunterId])
          .toArray();

        const existingStack = targetItems.find(
          (item) =>
            !item.deleted &&
            item.catalogItemId === sourceItem.catalogItemId &&
            item.kind === 'stackable',
        );

        if (existingStack && existingStack.kind === 'stackable') {
          existingStack.quantity += transfer.quantity;
          existingStack.carriedQuantity += transfer.quantity;
          existingStack.version += 1;
          existingStack.updatedAt = now;
          existingStack.updatedBy = context.performedBy;

          await db.inventoryItems.put(existingStack);
          receivedItemId = existingStack.id;
        } else {
          const newItem: StackableInventoryItem = {
            ...source,
            id: createId(),
            hunterId: transfer.targetHunterId,
            quantity: transfer.quantity,
            carriedQuantity: transfer.quantity,
            storedQuantity: 0,
            version: 1,
            createdAt: now,
            updatedAt: now,
            createdBy: context.performedBy,
            updatedBy: context.performedBy,
            deleted: false,
            deletedAt: null,
            deletedBy: null,
            deletionReason: null,
          };

          await db.inventoryItems.add(newItem);
          receivedItemId = newItem.id;
        }
      } else {
        if (transfer.quantity !== 1) {
          throw new Error('Item individual inválido.');
        }

        sourceItem.hunterId = transfer.targetHunterId;
        sourceItem.version += 1;
        sourceItem.updatedAt = now;
        sourceItem.updatedBy = context.performedBy;

        await db.inventoryItems.put(sourceItem);
      }

      transfer.status = 'approved';
      transfer.reviewedBy = context.performedBy;
      transfer.reviewedAt = now;
      transfer.reviewNote = reviewNote;
      transfer.operationId = createId();
      transfer.version += 1;
      transfer.updatedAt = now;
      transfer.updatedBy = context.performedBy;

      await db.inventoryTransfers.put(transfer);

      const sourceHistory = createHistoryEntry(
        transfer,
        transfer.sourceHunterId,
        'transfer-sent',
        context,
      );

      const targetHistory = createHistoryEntry(
        {
          ...transfer,
          inventoryItemId: receivedItemId,
        },
        transfer.targetHunterId,
        'transfer-received',
        context,
      );

      await db.inventoryHistory.bulkAdd([
        sourceHistory,
        targetHistory,
      ]);

      return transfer;
    },
  );
}

export async function rejectInventoryTransfer(
  transferId: string,
  context: TransferContext,
  reviewNote: string | null = null,
): Promise<InventoryTransfer> {
  return db.transaction(
    'rw',
    db.inventoryTransfers,
    async () => {
      const transfer = await db.inventoryTransfers.get(transferId);

      if (
        !transfer ||
        transfer.campaignId !== context.campaignId
      ) {
        throw new Error('Transferência não encontrada.');
      }

      if (transfer.status !== 'pending') {
        throw new Error('Esta transferência não está pendente.');
      }

      const now = new Date().toISOString();

      transfer.status = 'rejected';
      transfer.reviewedBy = context.performedBy;
      transfer.reviewedAt = now;
      transfer.reviewNote = reviewNote;
      transfer.version += 1;
      transfer.updatedAt = now;
      transfer.updatedBy = context.performedBy;

      await db.inventoryTransfers.put(transfer);

      return transfer;
    },
  );
}

export async function cancelInventoryTransfer(
  transferId: string,
  context: TransferContext,
): Promise<InventoryTransfer> {
  return db.transaction(
    'rw',
    db.inventoryTransfers,
    async () => {
      const transfer = await db.inventoryTransfers.get(transferId);

      if (
        !transfer ||
        transfer.campaignId !== context.campaignId
      ) {
        throw new Error('Transferência não encontrada.');
      }

      if (transfer.status !== 'pending') {
        throw new Error('Somente transferências pendentes podem ser canceladas.');
      }

      const now = new Date().toISOString();

      transfer.status = 'cancelled';
      transfer.cancelledBy = context.performedBy;
      transfer.cancelledAt = now;
      transfer.version += 1;
      transfer.updatedAt = now;
      transfer.updatedBy = context.performedBy;

      await db.inventoryTransfers.put(transfer);

      return transfer;
    },
  );
}

export async function getInventoryTransfer(
  transferId: string,
): Promise<InventoryTransfer | undefined> {
  return db.inventoryTransfers.get(transferId);
}

export async function listHunterTransfers(
  campaignId: string,
  hunterId: string,
  direction: 'sent' | 'received' | 'all' = 'all',
): Promise<InventoryTransfer[]> {
  const transfers = await db.inventoryTransfers
    .where('campaignId')
    .equals(campaignId)
    .toArray();

  return transfers.filter((transfer) => {
    if (direction === 'sent') {
      return transfer.sourceHunterId === hunterId;
    }

    if (direction === 'received') {
      return transfer.targetHunterId === hunterId;
    }

    return (
      transfer.sourceHunterId === hunterId ||
      transfer.targetHunterId === hunterId
    );
  });
}
