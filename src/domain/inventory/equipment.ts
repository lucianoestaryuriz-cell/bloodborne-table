
import type { AttributeName } from '../hunter/hunter';

export type WeaponHand = 'right' | 'left';

export type WeaponSlotIndex = 0 | 1;

export type AttireSlot =
  | 'head'
  | 'body'
  | 'hands'
  | 'legs';

export type RuneSlotIndex = 0 | 1 | 2;

export interface WeaponSlot {
  hand: WeaponHand;
  index: WeaponSlotIndex;
  inventoryItemId: string | null;
}

export interface AttireSlotRecord {
  slot: AttireSlot;
  inventoryItemId: string | null;
}

interface NormalRuneSlot {
  type: 'normal';
  index: RuneSlotIndex;
  inventoryItemId: string | null;
}

interface OathRuneSlot {
  type: 'oath';
  index: null;
  inventoryItemId: string | null;
}

export type RuneSlot =
  | NormalRuneSlot
  | OathRuneSlot;

export interface BloodGem {
  id: string;
  name: string;
  effect: string;
  slotIndex: number;
}

export interface WeaponEquipmentData {
  physicalDamage: number;
  bloodDamage: number;
  arcaneDamage: number;
  fireDamage: number;
  boltDamage: number;

  scaling: Partial<Record<AttributeName, string>>;
  requirements: Partial<Record<AttributeName, number>>;

  normalForm: string;
  transformedForm: string;

  movement: string;
  traits: string;
  reach: string;
  speed: string;

  upgradeLevel: number;
  maximumUpgradeLevel: number;

  bloodGems: BloodGem[];

  durability: number;
  maximumDurability: number;
}

export interface AttireEquipmentData {
  slot: AttireSlot;

  physicalDefense: number;
  bluntResistance: number;
  thrustResistance: number;

  bloodResistance: number;
  arcaneResistance: number;
  fireResistance: number;
  boltResistance: number;

  poisonResistance: number;
  frenzyResistance: number;
}

export interface RuneEquipmentData {
  effect: string;
  value: number | null;
  type: 'normal' | 'oath';
}

export interface HunterEquipmentLoadout {
  weapons: WeaponSlot[];
  attire: AttireSlotRecord[];
  runes: RuneSlot[];
}

export interface EquipmentComparison {
  currentItemId: string | null;
  newItemId: string;

  currentValues: Record<string, number>;
  newValues: Record<string, number>;
}
