
export type InventoryItemCategory =
  | 'weapon'
  | 'attire'
  | 'item'
  | 'key-item';

export type InventoryItemSubcategory =
  | 'consumable'
  | 'hunter-tool'
  | 'usable'
  | 'other';

export type InventoryItemAvailability =
  | 'available'
  | 'unavailable';

export type InventoryItemLocation =
  | 'carried'
  | 'stored';

export interface InventoryItemReference {
  campaignId: string | null;
  hunterId: string;
  catalogItemId: string;
}

export interface InventoryItemMetadata extends InventoryItemReference {
  id: string;
  name: string;
  description: string;

  category: InventoryItemCategory;
  subcategory?: InventoryItemSubcategory;

  availability: InventoryItemAvailability;
  missionIds: string[];

  version: number;
  createdAt: string;
  updatedAt: string;

  createdBy: string;
  updatedBy: string;
  deviceId: string;

  deleted: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
  deletionReason: string | null;
}

export interface StackableInventoryItem
  extends InventoryItemMetadata {
  kind: 'stackable';

  quantity: number;
  carriedQuantity: number;
  storedQuantity: number;

  carryLimit: number | null;
}

export interface IndividualInventoryItem
  extends InventoryItemMetadata {
  kind: 'individual';

  location: InventoryItemLocation;
}

export type InventoryItem =
  | StackableInventoryItem
  | IndividualInventoryItem;

export interface InventoryRecord {
  id: string;
  campaignId: string | null;
  hunterId: string;

  version: number;
  updatedAt: string;
  updatedBy: string;
  deviceId: string;
}
