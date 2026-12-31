
import { useCallback, useEffect, useState } from 'react';

import type { HunterEquipment } from '../../domain/hunter/hunter';
import type {
  InventoryItem,
} from '../../domain/inventory/inventory';
import type { CatalogItem } from '../../domain/inventory/catalog';
import type {
  HunterEquipmentLoadout,
  WeaponHand,
  WeaponSlotIndex,
} from '../../domain/inventory/equipment';

import { supabase } from '../../infrastructure/supabase/client';


import {
  acquireInventoryItem,
  listHunterInventory,
} from './services/inventoryService';

import { listCatalogItems } from './services/catalogService';

import {
  getEquipmentLoadout,
  equipWeapon,
  unequipWeapon,
} from './services/equipmentService';

import { getCurrentDeviceId } from './services/deviceService';

interface InventoryProps {
  hunterId: string;
  readOnly?: boolean;
  initialEquipment: HunterEquipment;
}

function InventoryItemImage({
  image,
  imageUrl: sourceUrl,
  name,
}: {
  image: Blob | null;
  imageUrl?: string;
  name: string;
}) {
  const [blobUrl, setBlobUrl] = useState('');

  useEffect(() => {
    if (!image) {
      setBlobUrl('');
      return;
    }

    const url = URL.createObjectURL(image);
    setBlobUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [image]);

  const finalImageUrl = blobUrl || sourceUrl;

  return (
    <div className="inventory-equipment-image">
      {finalImageUrl ? (
        <img src={finalImageUrl} alt={name} />
      ) : (
        <span>Sem imagem</span>
      )}
    </div>
  );
}
export function Inventory({
  hunterId,
  readOnly = false,
  initialEquipment,
}: InventoryProps) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [equipment, setEquipment] =
    useState<HunterEquipmentLoadout | null>(null);

  const [userId, setUserId] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [selectedCatalogItem, setSelectedCatalogItem] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const catalogById = new Map(
  catalog.map(item => [item.id, item]),
);

const getWeaponImage = (inventoryItemId: string | null) => {
  if (!inventoryItemId) return null;

  const inventoryItem = items.find(
    item => item.id === inventoryItemId,
  );

  if (!inventoryItem) return null;

  return catalogById.get(inventoryItem.catalogItemId)?.image ?? null;
};

  const equipmentContext = {
    campaignId: null,
    hunterId,
    performedBy: userId,
    deviceId,
  };

  const loadInventory = useCallback(async () => {
    if (!hunterId || !userId || !deviceId) return;

    try {
      setLoading(true);
      setError('');

      const [inventory, loadout] = await Promise.all([
        listHunterInventory(null, hunterId),
        getEquipmentLoadout(equipmentContext),
      ]);

      const hunterCatalog = await listCatalogItems(
        'global',
        undefined,
        'active',
      );

      setItems(inventory);
      setEquipment(loadout);
      setCatalog(hunterCatalog);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar o inventário.',
      );
    } finally {
      setLoading(false);
    }
  }, [hunterId, userId, deviceId]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        setLoading(true);
        setError('');

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) {
          throw new Error('Usuário não autenticado.');
        }

        const currentDeviceId = await getCurrentDeviceId(user.id);

        if (!active) return;

        setUserId(user.id);
        setDeviceId(currentDeviceId);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Não foi possível inicializar o inventário.',
          );
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  async function handleAddItem() {
    if (readOnly || !selectedCatalogItem || !userId || !deviceId) {
      return;
    }

    const catalogItem = catalog.find(
      item => item.id === selectedCatalogItem,
    );

    if (!catalogItem) {
      setError('Item de catálogo não encontrado.');
      return;
    }

    try {
      setAdding(true);
      setError('');

      const now = new Date().toISOString();

      const base = {
        id: crypto.randomUUID(),
        campaignId: null,
        hunterId,
        catalogItemId: catalogItem.id,
        name: catalogItem.name,
        description: catalogItem.description,
        category: catalogItem.category,
        subcategory: catalogItem.subcategory,
        availability: 'available' as const,
        missionIds: [],
        version: 1,
        createdAt: now,
        updatedAt: now,
        createdBy: userId,
        updatedBy: userId,
        deviceId,
        deleted: false,
        deletedAt: null,
        deletedBy: null,
        deletionReason: null,
      };

      const newItem: InventoryItem = catalogItem.stackable
        ? {
            ...base,
            kind: 'stackable',
            quantity: 1,
            carriedQuantity: 1,
            storedQuantity: 0,
            carryLimit: catalogItem.defaultCarryLimit,
          }
        : {
            ...base,
            kind: 'individual',
            location: 'carried',
          };

      await acquireInventoryItem(newItem, {
        performedBy: userId,
        deviceId,
        note: 'Adicionado pelo catálogo global.',
      });

      setSelectedCatalogItem('');
      await loadInventory();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível adicionar o item.',
      );
    } finally {
      setAdding(false);
    }
  }

  async function handleEquipWeapon(
    hand: WeaponHand,
    index: WeaponSlotIndex,
    itemId: string,
  ) {
    if (readOnly) return;

    try {
      const updated = itemId
        ? await equipWeapon(
  hand,
  index,
  itemId,
  equipmentContext,
  initialEquipment.arma
    .filter(item => typeof item !== 'string')
    .map(item => item.id),
)
        : await unequipWeapon(hand, index, equipmentContext);

      setEquipment(updated);
      setError('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível alterar o equipamento.',
      );
    }
  }

  if (loading) {
    return <p>Carregando inventário...</p>;
  }

  if (error && !userId) {
    return <p role="alert">{error}</p>;
  }


  const weapons = items.filter(
    item =>
      item.category === 'weapon' &&
      item.kind === 'individual' &&
      item.location === 'carried',
  );

  return (
    <section className="inventory-page">
      <header>
        <h2>Inventário</h2>
        <p>Itens e equipamentos deste caçador.</p>
      </header>

      {error && <p role="alert">{error}</p>}

      {!readOnly && (
        <section className="inventory-add">
          <h3>Adicionar item</h3>

          {catalog.length === 0 ? (
            <p>Nenhum item ativo disponível no catálogo global.</p>
          ) : (
            <>
              <label>
                Item do catálogo:

                <select
                  value={selectedCatalogItem}
                  onChange={event =>
                    setSelectedCatalogItem(event.target.value)
                  }
                >
                  <option value="">Selecione um item</option>

                  {catalog.map(item => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                disabled={!selectedCatalogItem || adding}
                onClick={() => void handleAddItem()}
              >
                {adding ? 'Adicionando...' : 'Adicionar ao inventário'}
              </button>
            </>
          )}
        </section>
      )}

<section className="equipment-section">
  <h3>Armas equipadas</h3>

  <div className="weapon-hands">
    {(['right', 'left'] as WeaponHand[]).map(hand => (
      <div className="weapon-hand" key={hand}>
        <h4>
          {hand === 'right' ? 'Mão direita' : 'Mão esquerda'}
        </h4>

        <div className="weapon-slots">
          {([0, 1] as WeaponSlotIndex[]).map(index => {
            const slot = equipment?.weapons.find(
              weapon =>
                weapon.hand === hand && weapon.index === index,
            );

            const equippedId = slot?.inventoryItemId ?? null;
const equippedWeapon = items.find(
  item => item.id === equippedId,
);

const equippedInitialWeapon = initialEquipment.arma.find(
  item => typeof item !== 'string' && item.id === equippedId,
);

            return (
              <div
                className={`weapon-slot ${
                  equippedId ? 'weapon-slot-equipped' : ''
                }`}
                key={`${hand}-${index}`}
              >
                <span className="weapon-slot-number">
                  Espaço {index + 1}
                </span>

                <InventoryItemImage
                 image={
                  equippedWeapon
                    ? getWeaponImage(equippedId)
                    : equippedInitialWeapon && typeof equippedInitialWeapon !== 'string'
                      ? equippedInitialWeapon.imagem ?? null
                      : null
}
imageUrl={
  equippedInitialWeapon && typeof equippedInitialWeapon !== 'string'
    ? equippedInitialWeapon.imagemUrl
    : undefined
}
                 name={
                    equippedWeapon?.name ??
                    (equippedInitialWeapon && typeof equippedInitialWeapon !== 'string'
                      ? equippedInitialWeapon.nome
                      : 'Nenhuma arma')
}
                />

<strong>
  {equippedWeapon?.name ??
    (equippedInitialWeapon && typeof equippedInitialWeapon !== 'string'
      ? equippedInitialWeapon.nome
      : 'Espaço vazio')}
</strong>

                <select
                  value={equippedId ?? ''}
                  disabled={readOnly}
                  onChange={event =>
                    void handleEquipWeapon(
                      hand,
                      index,
                      event.target.value,
                    )
                  }
                >
                  <option value="">Nenhuma arma</option>

{initialEquipment.arma
  .filter(item => typeof item !== 'string')
  .map(item => (
    <option key={item.id} value={item.id}>
      {item.nome}
    </option>
  ))}

{weapons.map(weapon => (
  <option key={weapon.id} value={weapon.id}>
    {weapon.name}
  </option>
))}
                </select>
              </div>
            );
          })}
        </div>
      </div>
    ))}
  </div>
</section>

      <section className="inventory-items">
        <h3>Pertences</h3>

        {(Object.entries(initialEquipment) as [string, HunterEquipment['arma']][]).map(
  ([category, categoryItems]) =>
    categoryItems.map((item, index) => {
    if (typeof item === 'string') {
      return (
        <article key={`${category}-${index}`}>
          <h4>{item}</h4>
        </article>
      );
    }

    return (
      <article key={`${category}-${item.id}`}>
        <InventoryItemImage
          image={item.imagem ?? null}
          imageUrl={item.imagemUrl}
          name={item.nome}
        />
        <h4>{item.nome}</h4>
        <p>{item.descricao}</p>
        <p>Quantidade: {item.quantidade}</p>
      </article>
    );
  }),
)}

        {items.length === 0 ? (
          <p>Este inventário ainda está vazio.</p>
        ) : (
          items.map(item => (
<article key={item.id}>
  <InventoryItemImage
    image={getWeaponImage(item.id)}
    name={item.name}
  />

  <h4>{item.name}</h4>

              <p>{item.description || 'Sem descrição.'}</p>

              <p>Categoria: {item.category}</p>

              {item.kind === 'stackable' && (
                <>
                  <p>Quantidade: {item.quantity}</p>
                  <p>Carregados: {item.carriedQuantity}</p>
                  <p>Armazenados: {item.storedQuantity}</p>
                </>
              )}

              {item.kind === 'individual' && (
                <p>
                  Localização:{' '}
                  {item.location === 'carried'
                    ? 'Carregado'
                    : 'Armazenado'}
                </p>
              )}
            </article>
          ))
        )}
      </section>
    </section>
  );
}
