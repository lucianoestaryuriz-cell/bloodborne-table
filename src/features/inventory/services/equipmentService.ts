import type {
  AttireSlot,
  HunterEquipmentLoadout,
  RuneSlot,
  WeaponHand,
  WeaponSlotIndex,
} from '../../../domain/inventory/equipment';

import type { InventoryHistoryEntry } from '../../../domain/inventory/history';

import { db } from '../../../infrastructure/database/db';

interface EquipmentContext {
  campaignId: string | null;
  hunterId: string;
  performedBy: string;
  deviceId: string;
}

const createId = () => crypto.randomUUID();

const createDefaultLoadout = (): HunterEquipmentLoadout => ({
  weapons: [
    { hand: 'right', index: 0, inventoryItemId: null },
    { hand: 'right', index: 1, inventoryItemId: null },
    { hand: 'left', index: 0, inventoryItemId: null },
    { hand: 'left', index: 1, inventoryItemId: null },
  ],
  attire: [
    { slot: 'head', inventoryItemId: null },
    { slot: 'body', inventoryItemId: null },
    { slot: 'hands', inventoryItemId: null },
    { slot: 'legs', inventoryItemId: null },
  ],
  runes: [
    { type: 'normal', index: 0, inventoryItemId: null },
    { type: 'normal', index: 1, inventoryItemId: null },
    { type: 'normal', index: 2, inventoryItemId: null },
    { type: 'oath', index: null, inventoryItemId: null },
  ],
});

function getLoadoutId(context: EquipmentContext): string {
  return context.campaignId === null
    ? `personal:${context.hunterId}`
    : `${context.campaignId}:${context.hunterId}`;
}

async function getOrCreateLoadout(context: EquipmentContext) {
  const id = getLoadoutId(context);

  const existing = await db.equipmentLoadouts.get(id);

  if (existing) {
    return existing;
  }

  const loadout = {
    id,
    campaignId: context.campaignId,
    hunterId: context.hunterId,
    ...createDefaultLoadout(),
  };

  await db.equipmentLoadouts.add(loadout);

  return loadout;
}

async function validateInventoryItem(
  inventoryItemId: string,
  context: EquipmentContext,
) {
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

  return item;
}

async function registerEquipmentHistory(
  inventoryItemId: string,
  event: 'equip' | 'unequip',
  context: EquipmentContext,
) {
  const item = await db.inventoryItems.get(inventoryItemId);

  if (
    !item ||
    item.campaignId !== context.campaignId ||
    item.hunterId !== context.hunterId
  ) {
    return;
  }

  const entry: InventoryHistoryEntry = {
    id: createId(),
    campaignId: context.campaignId,
    hunterId: context.hunterId,
    inventoryItemId: item.id,
    catalogItemId: item.catalogItemId,
    itemName: item.name,
    itemCategory: item.category,
    event,
    quantity: 1,
    performedBy: context.performedBy,
    performedAt: new Date().toISOString(),
    note: null,
    relatedHunterId: null,
    relatedOperationId: null,
    version: item.version,
    deviceId: context.deviceId,
  };

  await db.inventoryHistory.add(entry);
}

async function saveLoadout(
  loadout: Awaited<ReturnType<typeof getOrCreateLoadout>>,
) {
  await db.equipmentLoadouts.put(loadout);
}

export async function getEquipmentLoadout(
  context: EquipmentContext,
) {
  return getOrCreateLoadout(context);
}

export async function equipWeapon(
  hand: WeaponHand,
  index: WeaponSlotIndex,
  inventoryItemId: string,
  context: EquipmentContext,
  initialWeaponIds: string[] = [],
) {
  return db.transaction(
    'rw',
    db.inventoryItems,
    db.equipmentLoadouts,
    db.inventoryHistory,
    async () => {
const item = await db.inventoryItems.get(inventoryItemId);
const isInitialWeapon = initialWeaponIds.includes(inventoryItemId);

if (!item && !isInitialWeapon) {
  throw new Error(
    'Arma não encontrada ou indisponível.',
  );
}

if (item && (
  item.category !== 'weapon' ||
  item.kind !== 'individual' ||
  item.location !== 'carried'
)) {
  throw new Error(
    'A arma precisa ser individual e estar carregada.',
  );
}

      const loadout = await getOrCreateLoadout(context);

      const slot = loadout.weapons.find(
        weapon => weapon.hand === hand && weapon.index === index,
      );

      if (!slot) {
        throw new Error('Espaço de arma inválido.');
      }

      const previousId = slot.inventoryItemId;

      if (previousId === inventoryItemId) {
        return loadout;
      }

      if (
        loadout.weapons.some(
          weapon => weapon.inventoryItemId === inventoryItemId,
        )
      ) {
        throw new Error('Esta arma já está equipada.');
      }

      slot.inventoryItemId = inventoryItemId;

      await saveLoadout(loadout);

      if (previousId) {
        await registerEquipmentHistory(
          previousId,
          'unequip',
          context,
        );
      }

      await registerEquipmentHistory(
        inventoryItemId,
        'equip',
        context,
      );

      return loadout;
    },
  );
}

export async function equipAttire(
  attireSlot: AttireSlot,
  inventoryItemId: string,
  context: EquipmentContext,
) {
  return db.transaction(
    'rw',
    db.inventoryItems,
    db.equipmentLoadouts,
    db.inventoryHistory,
    db.attireDetails,
    async () => {
      const item = await validateInventoryItem(
        inventoryItemId,
        context,
      );

      if (item.category !== 'attire') {
        throw new Error('Este item não é uma vestimenta.');
      }

      if (item.kind !== 'individual' || item.location !== 'carried') {
        throw new Error(
          'A vestimenta precisa ser individual e estar carregada.',
        );
      }

      const attireDetails = await db.attireDetails
        .where('inventoryItemId')
        .equals(inventoryItemId)
        .first();

      if (
        !attireDetails ||
        attireDetails.campaignId !== context.campaignId ||
        attireDetails.hunterId !== context.hunterId
      ) {
        throw new Error(
          'Os detalhes desta vestimenta não foram cadastrados.',
        );
      }

      if (attireDetails.data.slot !== attireSlot) {
        throw new Error(
          'Esta vestimenta não pode ocupar este espaço.',
        );
      }

      const loadout = await getOrCreateLoadout(context);

      const slot = loadout.attire.find(
        attire => attire.slot === attireSlot,
      );

      if (!slot) {
        throw new Error('Espaço de vestimenta inválido.');
      }

      const previousId = slot.inventoryItemId;

      if (previousId === inventoryItemId) {
        return loadout;
      }

      if (
        loadout.attire.some(
          attire => attire.inventoryItemId === inventoryItemId,
        )
      ) {
        throw new Error('Esta vestimenta já está equipada.');
      }

      slot.inventoryItemId = inventoryItemId;

      await saveLoadout(loadout);

      if (previousId) {
        await registerEquipmentHistory(
          previousId,
          'unequip',
          context,
        );
      }

      await registerEquipmentHistory(
        inventoryItemId,
        'equip',
        context,
      );

      return loadout;
    },
  );
}

export async function equipRune(
  rune: RuneSlot,
  inventoryItemId: string,
  context: EquipmentContext,
) {
  return db.transaction(
    'rw',
    db.inventoryItems,
    db.equipmentLoadouts,
    db.inventoryHistory,
    db.runeDetails,
    async () => {
      const item = await validateInventoryItem(
        inventoryItemId,
        context,
      );

      if (item.kind !== 'individual' || item.location !== 'carried') {
        throw new Error(
          'A runa precisa ser individual e estar carregada.',
        );
      }

      const runeDetails = await db.runeDetails
        .where('inventoryItemId')
        .equals(inventoryItemId)
        .first();

      if (
        !runeDetails ||
        runeDetails.campaignId !== context.campaignId ||
        runeDetails.hunterId !== context.hunterId
      ) {
        throw new Error(
          'Os detalhes desta runa não foram cadastrados.',
        );
      }

      if (runeDetails.data.type !== rune.type) {
        throw new Error(
          'Esta runa não corresponde a este espaço.',
        );
      }

      const loadout = await getOrCreateLoadout(context);

      const slot = loadout.runes.find(
        current =>
          current.type === rune.type &&
          current.index === rune.index,
      );

      if (!slot) {
        throw new Error('Espaço de runa inválido.');
      }

      const previousId = slot.inventoryItemId;

      if (previousId === inventoryItemId) {
        return loadout;
      }

      if (
        loadout.runes.some(
          current => current.inventoryItemId === inventoryItemId,
        )
      ) {
        throw new Error('Esta runa já está equipada.');
      }

      slot.inventoryItemId = inventoryItemId;

      await saveLoadout(loadout);

      if (previousId) {
        await registerEquipmentHistory(
          previousId,
          'unequip',
          context,
        );
      }

      await registerEquipmentHistory(
        inventoryItemId,
        'equip',
        context,
      );

      return loadout;
    },
  );
}

export async function unequipWeapon(
  hand: WeaponHand,
  index: WeaponSlotIndex,
  context: EquipmentContext,
) {
  return db.transaction(
    'rw',
    db.equipmentLoadouts,
    db.inventoryHistory,
    db.inventoryItems,
    async () => {
      const loadout = await getOrCreateLoadout(context);

      const slot = loadout.weapons.find(
        weapon => weapon.hand === hand && weapon.index === index,
      );

      if (!slot?.inventoryItemId) {
        return loadout;
      }

      const previousId = slot.inventoryItemId;
      slot.inventoryItemId = null;

      await saveLoadout(loadout);

      await registerEquipmentHistory(
        previousId,
        'unequip',
        context,
      );

      return loadout;
    },
  );
}

export async function unequipAttire(
  attireSlot: AttireSlot,
  context: EquipmentContext,
) {
  return db.transaction(
    'rw',
    db.equipmentLoadouts,
    db.inventoryHistory,
    db.inventoryItems,
    async () => {
      const loadout = await getOrCreateLoadout(context);

      const slot = loadout.attire.find(
        attire => attire.slot === attireSlot,
      );

      if (!slot?.inventoryItemId) {
        return loadout;
      }

      const previousId = slot.inventoryItemId;
      slot.inventoryItemId = null;

      await saveLoadout(loadout);

      await registerEquipmentHistory(
        previousId,
        'unequip',
        context,
      );

      return loadout;
    },
  );
}

export async function unequipRune(
  rune: RuneSlot,
  context: EquipmentContext,
) {
  return db.transaction(
    'rw',
    db.equipmentLoadouts,
    db.inventoryHistory,
    db.inventoryItems,
    async () => {
      const loadout = await getOrCreateLoadout(context);

      const slot = loadout.runes.find(
        current =>
          current.type === rune.type &&
          current.index === rune.index,
      );

      if (!slot?.inventoryItemId) {
        return loadout;
      }

      const previousId = slot.inventoryItemId;
      slot.inventoryItemId = null;

      await saveLoadout(loadout);

      await registerEquipmentHistory(
        previousId,
        'unequip',
        context,
      );

      return loadout;
    },
  );
}