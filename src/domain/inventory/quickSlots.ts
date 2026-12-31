export type QuickSlotType = 'item' | 'personal-effect';

export type QuickSlotIndex = 0 | 1 | 2 | 3 | 4 | 5;

export type PersonalEffectSlotIndex = 0 | 1;

interface QuickSlotBase {
  id: string;
  campaignId: string | null;
  hunterId: string;
  inventoryItemId: string | null;
  assignedAt: string | null;
  assignedBy: string | null;
}

export interface ItemQuickSlot extends QuickSlotBase {
  type: 'item';
  index: QuickSlotIndex;
}

export interface PersonalEffectQuickSlot extends QuickSlotBase {
  type: 'personal-effect';
  index: PersonalEffectSlotIndex;
}

export type QuickSlot = ItemQuickSlot | PersonalEffectQuickSlot;

export interface QuickSlotAssignment {
  slotId: string;
  inventoryItemId: string;
  assignedAt: string;
  assignedBy: string;
}

export interface QuickSlotConfiguration {
  id: string;
  campaignId: string | null;
  hunterId: string;
  version: number;
  updatedAt: string;
  updatedBy: string;
  deviceId: string;
}