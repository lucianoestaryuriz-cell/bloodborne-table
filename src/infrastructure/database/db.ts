
import Dexie, { type Table } from 'dexie';

import type { HunterRecord } from '../../domain/hunter/hunter';
import type {
  CreatureTemplate,
  CreatureInstance,
} from '../../domain/creature/creature';
import type {
  NpcTemplate,
  NpcInstance,
} from '../../domain/npc/npc';
import type {
  MapRecord,
  MapMarkerRecord,
} from '../../domain/map/map';


import type {
  InventoryRecord,
  InventoryItem,
} from '../../domain/inventory/inventory';

import type {
  CatalogItem,
  CatalogItemCustomization,
} from '../../domain/inventory/catalog';

import type {
  HunterStorage,
  StorageAccessRule,
  StorageOperation,
} from '../../domain/inventory/storage';

import type {
  QuickSlot,
  QuickSlotConfiguration,
} from '../../domain/inventory/quickSlots';

import type {
  InventoryHistoryEntry,
} from '../../domain/inventory/history';

import type {
  InventoryTransfer,
} from '../../domain/inventory/transfer';

import type {
  MapCollectible,
  MapCollectibleHistory,
} from '../../domain/inventory/collectible';

import type {
  InventoryNotification,
  NotificationSoundSettings,
} from '../../domain/inventory/notification';

import type {
  SyncMetadata,
  SyncConflict,
  SyncDevice,
} from '../../domain/inventory/sync';

import type {
  HunterEquipmentLoadout,
  WeaponEquipmentData,
  AttireEquipmentData,
  RuneEquipmentData,
} from '../../domain/inventory/equipment';

export interface EquipmentImageRecord {
  
  id: string;
  imagem: Blob;
}


export interface HunterEquipmentLoadoutRecord
  extends HunterEquipmentLoadout {
  id: string;
  campaignId: string | null;
  hunterId: string;
}

export interface EquipmentDetailRecord<T> {
  id: string;
  campaignId: string | null;
  hunterId: string;
  inventoryItemId: string;
  data: T;
}

export class BloodborneDatabase extends Dexie {
  hunters!: Table<HunterRecord, string>;

  creatureTemplates!: Table<CreatureTemplate, string>;
  creatureInstances!: Table<CreatureInstance, string>;

  npcTemplates!: Table<NpcTemplate, string>;
  npcInstances!: Table<NpcInstance, string>;

  equipmentImages!: Table<EquipmentImageRecord, string>;

  maps!: Table<MapRecord, string>;
  mapMarkers!: Table<MapMarkerRecord, string>;

    // Inventário e catálogo
  inventoryRecords!: Table<InventoryRecord, string>;
  catalogItems!: Table<CatalogItem, string>;
  catalogCustomizations!: Table<CatalogItemCustomization, string>;
  inventoryItems!: Table<InventoryItem, string>;

  // Equipamentos
  equipmentLoadouts!: Table<HunterEquipmentLoadoutRecord, string>;
  weaponDetails!: Table<EquipmentDetailRecord<WeaponEquipmentData>, string>;
  attireDetails!: Table<EquipmentDetailRecord<AttireEquipmentData>, string>;
  runeDetails!: Table<EquipmentDetailRecord<RuneEquipmentData>, string>;

  // Armazenamento
  hunterStorages!: Table<HunterStorage, string>;
  storageAccessRules!: Table<StorageAccessRule, string>;
  storageOperations!: Table<StorageOperation, string>;

  // Espaços rápidos e histórico
  quickSlots!: Table<QuickSlot, string>;
  quickSlotConfigurations!: Table<QuickSlotConfiguration, string>;
  inventoryHistory!: Table<InventoryHistoryEntry, string>;

  // Transferências e colecionáveis
  inventoryTransfers!: Table<InventoryTransfer, string>;
  mapCollectibles!: Table<MapCollectible, string>;
  mapCollectibleHistory!: Table<MapCollectibleHistory, string>;

  // Notificações e sincronização
  inventoryNotifications!: Table<InventoryNotification, string>;
  notificationSoundSettings!: Table<NotificationSoundSettings, string>;
  syncMetadata!: Table<SyncMetadata, string>;
  syncConflicts!: Table<SyncConflict, string>;
  syncDevices!: Table<SyncDevice, string>;

  constructor() {
    super('BloodborneTable');

    this.version(1).stores({
      hunters: '&id, name',
      creatureTemplates: '&id, name',
      creatureInstances: '&id, campaignId, sourceTemplateId, name',
      npcTemplates: '&id, name',
      npcInstances: '&id, campaignId, sourceTemplateId, name',
    });

    this.version(2).stores({
      hunters: '&id, name',
      creatureTemplates: '&id, name',
      creatureInstances: '&id, campaignId, sourceTemplateId, name',
      npcTemplates: '&id, name',
      npcInstances: '&id, campaignId, sourceTemplateId, name',
      equipmentImages: '&id',
    });

    this.version(3).stores({
      hunters: '&id, name',
      creatureTemplates: '&id, name',
      creatureInstances: '&id, campaignId, sourceTemplateId, name',
      npcTemplates: '&id, name',
      npcInstances: '&id, campaignId, sourceTemplateId, name',
      equipmentImages: '&id',
      maps: '&id, name, createdAt',
    });

    this.version(4).stores({
      hunters: '&id, name',
      creatureTemplates: '&id, name',
      creatureInstances: '&id, campaignId, sourceTemplateId, name',
      npcTemplates: '&id, name',
      npcInstances: '&id, campaignId, sourceTemplateId, name',
      equipmentImages: '&id',
      maps: '&id, name, createdAt',
      mapMarkers: '&id, mapId, name, createdAt',

      
    });


this.version(5).stores({
  // Tabelas existentes — preservar
  hunters: '&id, name',
  creatureTemplates: '&id, name',
  creatureInstances: '&id, campaignId, sourceTemplateId, name',
  npcTemplates: '&id, name',
  npcInstances: '&id, campaignId, sourceTemplateId, name',
  equipmentImages: '&id',
  maps: '&id, name, createdAt',
  mapMarkers: '&id, mapId, name, createdAt',

  // Inventário e catálogo
  inventoryRecords: '&id, campaignId, hunterId',
  catalogItems: '&id, scope, campaignId, name, category, status',
  catalogCustomizations: '&id, campaignId, sourceCatalogItemId, customizedCatalogItemId',
  inventoryItems: '&id, campaignId, hunterId, catalogItemId, category, deleted',

  // Equipamentos
  equipmentLoadouts: '&id, campaignId, hunterId',
  weaponDetails: '&id, campaignId, hunterId, inventoryItemId',
  attireDetails: '&id, campaignId, hunterId, inventoryItemId',
  runeDetails: '&id, campaignId, hunterId, inventoryItemId',

  // Armazenamento
  hunterStorages: '&id, campaignId, hunterId',
  storageAccessRules: '&id, campaignId, locationId',
  storageOperations: '&id, campaignId, hunterId, inventoryItemId, operationId',

  // Espaços rápidos e histórico
  quickSlots: '&id, campaignId, hunterId, type, index',
  quickSlotConfigurations: '&id, campaignId, hunterId',
  inventoryHistory: '&id, campaignId, hunterId, inventoryItemId, performedAt',

  // Transferências e colecionáveis
  inventoryTransfers: '&id, campaignId, sourceHunterId, targetHunterId, status',
  mapCollectibles: '&id, campaignId, mapId, markerId, status',
  mapCollectibleHistory: '&id, campaignId, collectibleId, hunterId, collectedAt',

  // Notificações e sincronização
  inventoryNotifications: '&id, campaignId, hunterId, userId, center, createdAt',
  notificationSoundSettings: '&userId',
  syncMetadata: '&id, campaignId, hunterId, entityType, entityId, status, nextRetryAt',
  syncConflicts: '&id, campaignId, hunterId, entityType, entityId, resolvedAt',
  syncDevices: '&id, userId, lastSeenAt',
    });
    this.version(6).stores({
      // Tabelas existentes
      hunters: '&id, name',
      creatureTemplates: '&id, name',
      creatureInstances: '&id, campaignId, sourceTemplateId, name',
      npcTemplates: '&id, name',
      npcInstances: '&id, campaignId, sourceTemplateId, name',
      equipmentImages: '&id',
      maps: '&id, name, createdAt',
      mapMarkers: '&id, mapId, name, createdAt',

      // Inventário e catálogo
      inventoryRecords: '&id, campaignId, hunterId',
      catalogItems: '&id, scope, campaignId, name, category, status',
      catalogCustomizations:
        '&id, campaignId, sourceCatalogItemId, customizedCatalogItemId, [campaignId+sourceCatalogItemId]',
      inventoryItems:
        '&id, campaignId, hunterId, catalogItemId, category, deleted, [campaignId+hunterId]',

      // Equipamentos
      equipmentLoadouts: '&id, campaignId, hunterId',
      weaponDetails: '&id, campaignId, hunterId, inventoryItemId',
      attireDetails: '&id, campaignId, hunterId, inventoryItemId',
      runeDetails: '&id, campaignId, hunterId, inventoryItemId',

      // Armazenamento
      hunterStorages: '&id, campaignId, hunterId',
      storageAccessRules:
        '&id, campaignId, locationId, [campaignId+locationId]',
      storageOperations: '&id, campaignId, hunterId, inventoryItemId, operationId',

      // Espaços rápidos e histórico
      quickSlots:
        '&id, campaignId, hunterId, type, index, [campaignId+hunterId]',
      quickSlotConfigurations: '&id, campaignId, hunterId',
      inventoryHistory: '&id, campaignId, hunterId, inventoryItemId, performedAt',

      // Transferências e colecionáveis
      inventoryTransfers: '&id, campaignId, sourceHunterId, targetHunterId, status',
      mapCollectibles:
        '&id, campaignId, mapId, markerId, status, [campaignId+mapId]',
      mapCollectibleHistory:
        '&id, campaignId, collectibleId, hunterId, collectedAt, [campaignId+hunterId]',

      // Notificações e sincronização
      inventoryNotifications:
        '&id, campaignId, hunterId, userId, center, createdAt, [campaignId+userId]',
      notificationSoundSettings: '&userId',
      syncMetadata:
        '&id, campaignId, hunterId, entityType, entityId, status, nextRetryAt, [campaignId+entityType+entityId], [campaignId+status]',
      syncConflicts: '&id, campaignId, hunterId, entityType, entityId, resolvedAt',
      syncDevices: '&id, userId, lastSeenAt',
    });

  }
}

export const db = new BloodborneDatabase(); 
