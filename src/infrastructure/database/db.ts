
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
export interface EquipmentImageRecord {
  id: string;
  imagem: Blob;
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
  }
}

export const db = new BloodborneDatabase();
