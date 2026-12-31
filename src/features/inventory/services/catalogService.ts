
import type {
  CatalogItem,
  CatalogItemCustomization,
  CatalogScope,
  CatalogStatus,
  ExistingItemsUpdatePolicy,
  GlobalCatalogItem,
  CampaignCatalogItem,
} from '../../../domain/inventory/catalog';

import type {
  InventoryItemCategory,
  InventoryItemSubcategory,
} from '../../../domain/inventory/inventory';

import { db } from '../../../infrastructure/database/db';

interface CatalogContext {
  performedBy: string;
  deviceId: string;
  campaignId?: string;
}

interface CreateCatalogItemInput {
  name: string;
  description: string;
  category: InventoryItemCategory;
  subcategory?: InventoryItemSubcategory;
  image?: Blob | null;
  stackable: boolean;
  defaultCarryLimit?: number | null;
}

interface UpdateCatalogItemInput {
  name?: string;
  description?: string;
  category?: InventoryItemCategory;
  subcategory?: InventoryItemSubcategory;
  image?: Blob | null;
  stackable?: boolean;
  defaultCarryLimit?: number | null;
}

const createId = () => crypto.randomUUID();

function validateCatalogInput(
  input: CreateCatalogItemInput | UpdateCatalogItemInput,
): void {
  if (input.name !== undefined && !input.name.trim()) {
    throw new Error('O nome do item não pode ficar vazio.');
  }

  if (
    input.defaultCarryLimit !== undefined &&
    input.defaultCarryLimit !== null &&
    (!Number.isInteger(input.defaultCarryLimit) ||
      input.defaultCarryLimit <= 0)
  ) {
    throw new Error('O limite de transporte deve ser positivo.');
  }

  if (
    input.stackable === false &&
    input.defaultCarryLimit !== undefined &&
    input.defaultCarryLimit !== null
  ) {
    throw new Error(
      'Itens individuais não podem possuir limite de transporte por pilha.',
    );
  }
}

function createBaseData(
  input: CreateCatalogItemInput,
  context: CatalogContext,
) {
  const now = new Date().toISOString();

  return {
    id: createId(),
    name: input.name.trim(),
    description: input.description,
    category: input.category,
    subcategory: input.subcategory,
    image: input.image ?? null,
    stackable: input.stackable,
    defaultCarryLimit: input.stackable
      ? input.defaultCarryLimit ?? null
      : null,
    status: 'active' as const,
    createdAt: now,
    updatedAt: now,
    createdBy: context.performedBy,
    updatedBy: context.performedBy,
    version: 1,
    deviceId: context.deviceId,
  };
}

export async function createGlobalCatalogItem(
  input: CreateCatalogItemInput,
  context: CatalogContext,
): Promise<GlobalCatalogItem> {
  validateCatalogInput(input);

  const item: GlobalCatalogItem = {
    ...createBaseData(input, context),
    scope: 'global',
    campaignId: null,
    sourceCatalogItemId: null,
  };

  await db.catalogItems.add(item);

  return item;
}

export async function createCampaignCatalogItem(
  input: CreateCatalogItemInput,
  context: CatalogContext,
): Promise<CampaignCatalogItem> {
  validateCatalogInput(input);

  if (!context.campaignId) {
    throw new Error('É necessário informar a campanha.');
  }

  const item: CampaignCatalogItem = {
    ...createBaseData(input, context),
    scope: 'campaign',
    campaignId: context.campaignId,
    sourceCatalogItemId: '',
  };

  await db.catalogItems.add(item);

  return item;
}

export async function getCatalogItem(
  itemId: string,
): Promise<CatalogItem | undefined> {
  return db.catalogItems.get(itemId);
}

export async function listCatalogItems(
  scope: CatalogScope,
  campaignId?: string,
  status?: CatalogStatus,
): Promise<CatalogItem[]> {
  const items = await db.catalogItems.toArray();

  return items.filter((item) => {
    if (item.scope !== scope) {
      return false;
    }

    if (
      scope === 'campaign' &&
      item.campaignId !== campaignId
    ) {
      return false;
    }

    if (status && item.status !== status) {
      return false;
    }

    return true;
  });
}

export async function updateCatalogItem(
  itemId: string,
  input: UpdateCatalogItemInput,
  context: CatalogContext,
): Promise<CatalogItem> {
  validateCatalogInput(input);

  return db.transaction(
    'rw',
    db.catalogItems,
    async () => {
      const item = await db.catalogItems.get(itemId);

      if (!item) {
        throw new Error('Item de catálogo não encontrado.');
      }

      if (
        item.scope === 'campaign' &&
        item.campaignId !== context.campaignId
      ) {
        throw new Error('Este item pertence a outra campanha.');
      }

      const updated: CatalogItem = {
        ...item,
        ...input,
        name: input.name?.trim() ?? item.name,
        defaultCarryLimit:
          input.stackable === false
            ? null
            : input.defaultCarryLimit !== undefined
              ? input.defaultCarryLimit
              : item.defaultCarryLimit,
        updatedAt: new Date().toISOString(),
        updatedBy: context.performedBy,
        version: item.version + 1,
        deviceId: context.deviceId,
      };

      await db.catalogItems.put(updated);

      return updated;
    },
  );
}

export async function changeCatalogItemStatus(
  itemId: string,
  status: CatalogStatus,
  context: CatalogContext,
): Promise<CatalogItem> {
  return db.transaction(
    'rw',
    db.catalogItems,
    async () => {
      const item = await db.catalogItems.get(itemId);

      if (!item) {
        throw new Error('Item de catálogo não encontrado.');
      }

      if (
        item.scope === 'campaign' &&
        item.campaignId !== context.campaignId
      ) {
        throw new Error('Este item pertence a outra campanha.');
      }

      const updated: CatalogItem = {
        ...item,
        status,
        updatedAt: new Date().toISOString(),
        updatedBy: context.performedBy,
        version: item.version + 1,
        deviceId: context.deviceId,
      };

      await db.catalogItems.put(updated);

      return updated;
    },
  );
}

export async function customizeGlobalCatalogItem(
  sourceCatalogItemId: string,
  input: UpdateCatalogItemInput,
  policy: ExistingItemsUpdatePolicy,
  context: CatalogContext,
): Promise<{
  item: CampaignCatalogItem;
  customization: CatalogItemCustomization;
}> {
  validateCatalogInput(input);

  if (!context.campaignId) {
    throw new Error('É necessário informar a campanha.');
  }
  const campaignId = context.campaignId;    

  return db.transaction(
    'rw',
    db.catalogItems,
    db.catalogCustomizations,
    async () => {
      const source = await db.catalogItems.get(sourceCatalogItemId);

      if (!source || source.scope !== 'global') {
        throw new Error('Item global não encontrado.');
      }

      const existingCustomization = await db.catalogCustomizations
        .where('[campaignId+sourceCatalogItemId]')
        .equals([context.campaignId!, sourceCatalogItemId])
        .first();

      if (existingCustomization) {
        throw new Error('Este item já foi personalizado nesta campanha.');
      }

      const now = new Date().toISOString();

      const item: CampaignCatalogItem = {
        ...source,
        ...input,
        id: createId(),
        name: input.name?.trim() ?? source.name,
        scope: 'campaign',
        campaignId,
        sourceCatalogItemId: source.id,
        image: input.image !== undefined ? input.image : source.image,
        defaultCarryLimit:
          input.stackable === false
            ? null
            : input.defaultCarryLimit !== undefined
              ? input.defaultCarryLimit
              : source.defaultCarryLimit,
        createdAt: now,
        updatedAt: now,
        createdBy: context.performedBy,
        updatedBy: context.performedBy,
        version: 1,
        deviceId: context.deviceId,
      };

      const customization: CatalogItemCustomization = {
        id: createId(),
        campaignId,
        sourceCatalogItemId: source.id,
        customizedCatalogItemId: item.id,
        existingItemsPolicy: policy,
        createdAt: now,
        updatedAt: now,
        updatedBy: context.performedBy,
        version: 1,
        deviceId: context.deviceId,
      };

      await db.catalogItems.add(item);
      await db.catalogCustomizations.add(customization);

      return { item, customization };
    },
  );
}
