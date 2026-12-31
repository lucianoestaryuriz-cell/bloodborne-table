
import { useEffect, useMemo, useState } from 'react';

import '../../styles/catalog.css';

import { CLASSES } from '../../domain/hunter/hunterOptions';
import type { ClassEquipment } from '../../domain/hunter/hunterOptions';

import type { HunterRecord } from '../../domain/hunter/hunter';

import type {
  InventoryItem,
  InventoryItemCategory,
  InventoryItemSubcategory,
} from '../../domain/inventory/inventory';

import {
  listHunters,
} from '../../infrastructure/database/hunters';

import { supabase } from '../../infrastructure/supabase/client';

import {
  createGlobalCatalogItem,
  listCatalogItems,
} from '../inventory/services/catalogService';

import {
  acquireInventoryItem,
} from '../inventory/services/inventoryService';

function getCatalogItems(): ClassEquipment[] {
  const items = new Map<string, ClassEquipment>();

  Object.values(CLASSES).forEach((classe) => {
    classe.equipamentos.forEach((item) => {
      const chave = `${item.categoria}:${item.nome.toLowerCase()}`;

      if (!items.has(chave)) {
        items.set(chave, item);
      }
    });
  });

  return Array.from(items.values());
}

function getInventoryCategory(
  category: ClassEquipment['categoria'],
): InventoryItemCategory {
  switch (category) {
    case 'arma':
      return 'weapon';

    case 'armadura':
      return 'attire';

    case 'consumivel':
    case 'ferramenta':
      return 'item';

    case 'diversos':
      return 'key-item';
  }
}

function getInventorySubcategory(
  category: ClassEquipment['categoria'],
): InventoryItemSubcategory | undefined {
  switch (category) {
    case 'consumivel':
      return 'consumable';

    case 'ferramenta':
      return 'hunter-tool';

    case 'diversos':
      return 'other';

    default:
      return undefined;
  }
}

async function getEquipmentImageBlob(
  imageUrl: string | null | undefined,
): Promise<Blob | null> {
  if (!imageUrl) return null;

  try {
    const response = await fetch(imageUrl);

    if (!response.ok) return null;

    return await response.blob();
  } catch (error) {
    console.error('Não foi possível carregar a imagem:', error);
    return null;
  }
}

function getDeviceId(): string {
  const storageKey = 'bloodborne-table-device-id';

  let deviceId = localStorage.getItem(storageKey);

  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem(storageKey, deviceId);
  }

  return deviceId;
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string | number | undefined;
}) {
  if (value === undefined || value === '') return null;

  return (
    <div className="catalog-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function CatalogItemPage({ itemId }: { itemId: string }) {
  const item = useMemo(
    () => getCatalogItems().find(
      (equipamento) => equipamento.id === itemId,
    ),
    [itemId],
  );

  const [hunters, setHunters] = useState<HunterRecord[]>([]);
  const [hunterSelecionado, setHunterSelecionado] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;

    listHunters()
      .then((resultado) => {
        if (ativo) setHunters(resultado);
      })
      .catch((erro) => {
        console.error('Erro ao carregar caçadores:', erro);

        if (ativo) {
          setMensagem('Não foi possível carregar os caçadores.');
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  async function adicionarAoInventario() {
    const hunter = hunters.find(
      (registro) => registro.id === hunterSelecionado,
    );

    if (!hunter || !item) {
      setMensagem('Selecione um caçador válido.');
      return;
    }

    setSalvando(true);
    setMensagem('');

    try {
      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        throw new Error('Usuário não autenticado.');
      }

      const userId = data.user.id;
      const deviceId = getDeviceId();

      const category = getInventoryCategory(item.categoria);
      const subcategory = getInventorySubcategory(item.categoria);

      const stackable = item.categoria === 'consumivel';

      const imageBlob = await getEquipmentImageBlob(item.imagem);

      const catalogItems = await listCatalogItems(
        'global',
        undefined,
        'active',
      );

      let catalogItem = catalogItems.find(
        (catalogEntry) =>
          catalogEntry.name.toLowerCase() === item.nome.toLowerCase() &&
          catalogEntry.category === category,
      );

      if (!catalogItem) {
        catalogItem = await createGlobalCatalogItem(
          {
            name: item.nome,
            description: item.descricao,
            category,
            subcategory,
            image: imageBlob,
            stackable,
            defaultCarryLimit: null,
          },
          {
            performedBy: userId,
            deviceId,
          },
        );
      }

      const now = new Date().toISOString();

      const baseData = {
        id: crypto.randomUUID(),
        campaignId: null,
        hunterId: hunter.id,
        catalogItemId: catalogItem.id,
        name: item.nome,
        description: item.descricao,
        category,
        subcategory,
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

      let inventoryItem: InventoryItem;

      if (stackable) {
        inventoryItem = {
          ...baseData,
          kind: 'stackable',
          quantity: item.quantidade,
          carriedQuantity: item.quantidade,
          storedQuantity: 0,
          carryLimit: catalogItem.defaultCarryLimit,
        };
      } else {
        inventoryItem = {
          ...baseData,
          kind: 'individual',
          location: 'carried',
        };
      }

      await acquireInventoryItem(inventoryItem, {
        performedBy: userId,
        deviceId,
        note: 'Adquirido pelo Arsenal de Eryndor.',
      });

      setMensagem(
        `${item.nome} foi adicionado ao inventário de ${hunter.name}.`,
      );
    } catch (erro) {
      console.error('Erro ao adicionar equipamento:', erro);

      setMensagem(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível adicionar o equipamento.',
      );
    } finally {
      setSalvando(false);
    }
  }

  if (!item) {
    return (
      <section className="catalog-page">
        <p>Este equipamento não foi encontrado no catálogo.</p>

        <button
          type="button"
          onClick={() => {
            window.location.hash = '#/catalogo';
          }}
        >
          Voltar ao catálogo
        </button>
      </section>
    );
  }

  const dados: [string, string | number | undefined][] = item.dadosArma
    ? [
        ['Dano', item.dadosArma.dano],
        ['Tipo de dano', item.dadosArma.tipoDano],
        ['Alcance', item.dadosArma.alcance],
        ['Escalonamento', item.dadosArma.escalonamento],
        ['Requisitos', item.dadosArma.requisitos],
        ['Efeitos', item.dadosArma.efeitos],
      ]
    : item.dadosArmadura
      ? [
          ['Defesa', item.dadosArmadura.defesa],
          ['Resistência física', item.dadosArmadura.resistenciaFisica],
          ['Resistência a corte', item.dadosArmadura.resistenciaCorte],
          ['Resistência a perfuração', item.dadosArmadura.resistenciaPerfuracao],
          ['Resistência arcana', item.dadosArmadura.resistenciaArcana],
          ['Resistência a fogo', item.dadosArmadura.resistenciaFogo],
          ['Resistência a raio', item.dadosArmadura.resistenciaRaio],
          ['Efeitos', item.dadosArmadura.efeitos],
        ]
      : item.dadosConsumivel
        ? [
            ['Efeito', item.dadosConsumivel.efeito],
            ['Recuperação', item.dadosConsumivel.recuperacao],
            ['Duração', item.dadosConsumivel.duracao],
            ['Quantidade por uso', item.dadosConsumivel.quantidadePorUso],
          ]
        : item.dadosFerramenta
          ? [
              ['Custo', item.dadosFerramenta.custo],
              ['Efeito', item.dadosFerramenta.efeito],
              ['Requisitos', item.dadosFerramenta.requisitos],
              ['Duração', item.dadosFerramenta.duracao],
            ]
          : [];

  return (
    <section className="catalog-page">
      <button
        type="button"
        className="catalog-back"
        onClick={() => {
          window.location.hash = '#/catalogo';
        }}
      >
        ← Voltar ao Arsenal de Eryndor
      </button>

      <div className="catalog-inspection">
        <div className="catalog-inspection-image">
          {item.imagem ? (
            <img src={item.imagem} alt={item.nome} />
          ) : (
            <div className="catalog-item-placeholder">
              Imagem indisponível
            </div>
          )}
        </div>

        <div className="catalog-inspection-info">
          <span className="catalog-eyebrow">
            {item.categoria.toUpperCase()}
          </span>

          <h2>{item.nome}</h2>
          <p>{item.descricao}</p>

          <div className="catalog-stats">
            {dados.map(([label, value]) => (
              <Stat
                key={label}
                label={label}
                value={value}
              />
            ))}
          </div>

          <div className="catalog-add-area">
            <h3>Adicionar ao inventário</h3>

            {carregando ? (
              <p>Carregando caçadores...</p>
            ) : hunters.length === 0 ? (
              <p>Nenhum caçador foi encontrado.</p>
            ) : (
              <>
                <select
                  value={hunterSelecionado}
                  onChange={(event) =>
                    setHunterSelecionado(event.target.value)
                  }
                >
                  <option value="">Selecione um caçador</option>

                  {hunters.map((hunter) => (
                    <option key={hunter.id} value={hunter.id}>
                      {hunter.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={adicionarAoInventario}
                  disabled={!hunterSelecionado || salvando}
                >
                  {salvando
                    ? 'Adicionando...'
                    : 'Adicionar equipamento'}
                </button>
              </>
            )}

            {mensagem && (
              <p className="catalog-message" role="status">
                {mensagem}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
