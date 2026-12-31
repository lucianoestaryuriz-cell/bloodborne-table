
import type {
  InventoryItemCategory,
  InventoryItemSubcategory,
} from './inventory';

export type CatalogScope = 'global' | 'campaign';

export type CatalogStatus = 'active' | 'archived';

export type ExistingItemsUpdatePolicy =
  | 'existing-and-future'
  | 'future-only';

interface CatalogItemBase {
  id: string;

  name: string;
  description: string;

  category: InventoryItemCategory;
  subcategory?: InventoryItemSubcategory;

  image: Blob | null;

  stackable: boolean;
  defaultCarryLimit: number | null;

  status: CatalogStatus;

  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;

  version: number;
  deviceId: string;
}

export interface GlobalCatalogItem extends CatalogItemBase {
  scope: 'global';
  campaignId: null;
  sourceCatalogItemId: null;
}

export interface CampaignCatalogItem extends CatalogItemBase {
  scope: 'campaign';
  campaignId: string;
  sourceCatalogItemId: string;
}

export type CatalogItem =
  | GlobalCatalogItem
  | CampaignCatalogItem;

export interface CatalogItemCustomization {
  id: string;

  campaignId: string;
  sourceCatalogItemId: string;
  customizedCatalogItemId: string;

  existingItemsPolicy: ExistingItemsUpdatePolicy;

  createdAt: string;
  updatedAt: string;
  updatedBy: string;
  version: number;
  deviceId: string;
}
