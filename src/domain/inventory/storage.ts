
export type StorageAccessLocation =
  | 'hunters-dream'
  | 'authorized-location';

export type StorageOperationType =
  | 'deposit'
  | 'withdraw';

export interface HunterStorage {
  id: string;
  campaignId: string | null;
  hunterId: string;

  createdAt: string;
  updatedAt: string;

  version: number;
}

export interface StorageAccessRule {
  id: string;

  campaignId: string;
  locationId: string;

  authorized: boolean;
  authorizedBy: string;
  updatedAt: string;
}

export interface StorageOperation {
  id: string;

  campaignId: string | null;
  hunterId: string;
  inventoryItemId: string;

  type: StorageOperationType;
  quantity: number;

  location: StorageAccessLocation;
  locationId: string;

  performedBy: string;
  performedAt: string;

  operationId: string;
}
