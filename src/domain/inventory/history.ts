
export type InventoryHistoryEvent =
  | 'acquisition'
  | 'use'
  | 'consumption'
  | 'loss'
  | 'transfer-sent'
  | 'transfer-received'
  | 'upgrade'
  | 'storage-deposit'
  | 'storage-withdraw'
  | 'equip'
  | 'unequip'
  | 'discard'
  | 'master-removal'
  | 'mission-removal';

export interface InventoryHistoryEntry {
  id: string;

  campaignId: string | null;
  hunterId: string;

  inventoryItemId: string;
  catalogItemId: string;

  itemName: string;
  itemCategory: string;

  event: InventoryHistoryEvent;
  quantity: number;

  performedBy: string;
  performedAt: string;

  note: string | null;

  relatedHunterId: string | null;
  relatedOperationId: string | null;

  version: number;
  deviceId: string;
}
