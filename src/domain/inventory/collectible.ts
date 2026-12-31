
export type MapCollectibleStatus =
  | 'unavailable'
  | 'available'
  | 'collected';

export interface MapCollectible {
  id: string;

  campaignId: string;
  mapId: string;
  markerId: string;

  catalogItemId: string;
  quantity: number;

  status: MapCollectibleStatus;

  authorizedBy: string | null;
  authorizedAt: string | null;

  collectedByHunterId: string | null;
  collectedByUserId: string | null;
  collectedAt: string | null;

  version: number;
  updatedAt: string;
  updatedBy: string;
  deviceId: string;
}

export interface MapCollectibleHistory {
  id: string;

  collectibleId: string;
  campaignId: string;
  mapId: string;

  hunterId: string;
  userId: string;

  catalogItemId: string;
  itemName: string;
  quantity: number;

  collectedAt: string;

  operationId: string;
  deviceId: string;
}
