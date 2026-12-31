import type {
  QuickSlot,
  QuickSlotIndex,
  PersonalEffectSlotIndex,
  QuickSlotType,
} from '../../../domain/inventory/quickSlots';

import { db } from '../../../infrastructure/database/db';

interface QuickSlotContext {
  campaignId: string | null;
  hunterId: string;
  performedBy: string;
  deviceId: string;
}

const createId = () => crypto.randomUUID();

function createDefaultSlots(context: QuickSlotContext): QuickSlot[] {
  const itemSlots: QuickSlot[] = Array.from(
    { length: 6 },
    (_, index) => ({
      id: createId(),
      campaignId: context.campaignId,
      hunterId: context.hunterId,
      type: 'item',
      index: index as QuickSlotIndex,
      inventoryItemId: null,
      assignedAt: null,
      assignedBy: null,
    }),
  );

  const personalEffectSlots: QuickSlot[] = Array.from(
    { length: 2 },
    (_, index) => ({
      id: createId(),
      campaignId: context.campaignId,
      hunterId: context.hunterId,
      type: 'personal-effect',
      index: index as PersonalEffectSlotIndex,
      inventoryItemId: null,
      assignedAt: null,
      assignedBy: null,
    }),
  );

  return [...itemSlots, ...personalEffectSlots];
}

async function getOrCreateSlots(context: QuickSlotContext) {
  const hunterSlots = await db.quickSlots
    .where('hunterId')
    .equals(context.hunterId)
    .toArray();

  const existing = hunterSlots.filter(
    slot => slot.campaignId === context.campaignId,
  );

  if (existing.length > 0) {
    return existing;
  }

  const slots = createDefaultSlots(context);

  await db.quickSlots.bulkAdd(slots);

  return slots;
}

function validateSlotType(
  type: QuickSlotType,
  index: number,
) {
  if (type === 'item' && (index < 0 || index > 5)) {
    throw new Error('Espaço de item inválido.');
  }

  if (
    type === 'personal-effect' &&
    (index < 0 || index > 1)
  ) {
    throw new Error('Espaço de efeito pessoal inválido.');
  }
}

export async function getQuickSlots(context: QuickSlotContext) {
  return getOrCreateSlots(context);
}

export async function assignQuickSlot(
  type: QuickSlotType,
  index: number,
  inventoryItemId: string,
  context: QuickSlotContext,
) {
  validateSlotType(type, index);

  return db.transaction(
    'rw',
    db.quickSlots,
    db.inventoryItems,
    async () => {
      const item = await db.inventoryItems.get(inventoryItemId);

      if (
        !item ||
        item.deleted ||
        item.campaignId !== context.campaignId ||
        item.hunterId !== context.hunterId
      ) {
        throw new Error(
          'Item não encontrado ou indisponível no inventário.',
        );
      }

      const slots = await getOrCreateSlots(context);

      const selectedSlot = slots.find(
        slot => slot.type === type && slot.index === index,
      );

      if (!selectedSlot) {
        throw new Error('Espaço rápido não encontrado.');
      }

      const alreadyAssigned = slots.some(
        slot =>
          slot.inventoryItemId === inventoryItemId &&
          slot.id !== selectedSlot.id,
      );

      if (alreadyAssigned) {
        throw new Error(
          'Este item já está atribuído a outro espaço rápido.',
        );
      }

      selectedSlot.inventoryItemId = inventoryItemId;
      selectedSlot.assignedAt = new Date().toISOString();
      selectedSlot.assignedBy = context.performedBy;

      await db.quickSlots.put(selectedSlot);

      return slots;
    },
  );
}

export async function removeQuickSlotAssignment(
  type: QuickSlotType,
  index: number,
  context: QuickSlotContext,
) {
  validateSlotType(type, index);

  return db.transaction(
    'rw',
    db.quickSlots,
    async () => {
      const slots = await getOrCreateSlots(context);

      const selectedSlot = slots.find(
        slot => slot.type === type && slot.index === index,
      );

      if (!selectedSlot) {
        throw new Error('Espaço rápido não encontrado.');
      }

      selectedSlot.inventoryItemId = null;
      selectedSlot.assignedAt = null;
      selectedSlot.assignedBy = null;

      await db.quickSlots.put(selectedSlot);

      return slots;
    },
  );
}

export async function clearQuickSlots(context: QuickSlotContext) {
  await db.transaction(
    'rw',
    db.quickSlots,
    async () => {
      const hunterSlots = await db.quickSlots
        .where('hunterId')
        .equals(context.hunterId)
        .toArray();

      const slots = hunterSlots.filter(
        slot => slot.campaignId === context.campaignId,
      );

      await db.quickSlots.bulkDelete(
        slots.map(slot => slot.id),
      );
    },
  );
}