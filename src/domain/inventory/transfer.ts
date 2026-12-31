
export type InventoryTransferStatus =
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'cancelled'
  | 'failed';

export interface InventoryTransfer {
  id: string;

  campaignId: string;

  sourceHunterId: string;
  targetHunterId: string;

  inventoryItemId: string;
  catalogItemId: string;

  quantity: number;

  status: InventoryTransferStatus;

  requestedBy: string;
  requestedAt: string;

  reviewedBy: string | null;
  reviewedAt: string | null;

  reviewNote: string | null;

  cancelledBy: string | null;
  cancelledAt: string | null;

  failureReason: string | null;

  operationId: string | null;

  version: number;
  updatedAt: string;
  updatedBy: string;
  deviceId: string;
}
