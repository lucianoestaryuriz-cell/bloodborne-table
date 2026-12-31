import { beforeEach, describe, expect, it } from 'vitest';

import { db } from '../src/infrastructure/database/db';
import {
  createCreatureTemplate,
  addCreatureToCampaign,
  updateCreatureTemplate,
  listCampaignCreatures,
} from '../src/infrastructure/database/creatures';
import {
  createNpcTemplate,
  addNpcToCampaign,
  updateNpcTemplate,
  listCampaignNpcs,
} from '../src/infrastructure/database/npcs';

beforeEach(async () => {
  await Promise.all([
    db.hunters.clear(),
    db.creatureTemplates.clear(),
    db.creatureInstances.clear(),
    db.npcTemplates.clear(),
    db.npcInstances.clear(),
  ]);
});

describe('cópias independentes de campanha', () => {
  it('mantém a criatura independente do modelo original', async () => {
    const portrait = new Blob(['retrato original'], { type: 'image/png' });

    const templateId = await createCreatureTemplate({
      name: 'Criatura de teste',
      portrait,
      system: {
        categoria: 'Besta',
        pv: { value: 20, max: 20 },
        defesa: 12,
        movimento: 'Normal',
        ecos: 10,
        comportamento: 'Hostil',
        habilidades: [{ title: 'Ataque', content: 'Ataque original' }],
        resistencias: 'Fogo',
        vulnerabilidades: 'Raio',
        mestre: {
          observacoesPrivadas: [
            { title: 'Segredo', content: 'Informação original' },
          ],
        },
      },
    });

    const instanceId = await addCreatureToCampaign(
      templateId,
      'campanha-teste',
    );

    await updateCreatureTemplate(templateId, {
      name: 'Criatura alterada',
      system: {
        categoria: 'Alterada',
        pv: { value: 1, max: 1 },
        defesa: 1,
        movimento: 'Lento',
        ecos: 1,
        comportamento: 'Alterado',
        habilidades: [],
        resistencias: '',
        vulnerabilidades: '',
        mestre: { observacoesPrivadas: [] },
      },
      portrait: new Blob(['novo retrato'], { type: 'image/png' }),
    });

    const instances = await listCampaignCreatures('campanha-teste');
    const instance = instances.find((item) => item.id === instanceId);

    expect(instance).toBeDefined();
    expect(instance?.name).toBe('Criatura de teste');
    expect(instance?.system.pv.max).toBe(20);
    expect(instance?.system.habilidades[0]?.content).toBe('Ataque original');
    expect(await instance?.portrait?.text()).toBe('retrato original');
  });

  it('mantém o NPC independente do modelo original', async () => {
    const templateId = await createNpcTemplate({
      name: 'NPC de teste',
      portrait: new Blob(['retrato NPC'], { type: 'image/png' }),
      system: {
        localizacao: 'Yharnam',
        historia: [{ title: 'Passado', content: 'História original' }],
        personalidade: [{ title: 'Traços', content: 'Personalidade original' }],
        relacoes: [
          { nome: 'Aliado', relacao: 'Amigo', notas: 'Nota original' },
        ],
        segredos: {
          informacoesSecretas: [
            { title: 'Segredo', content: 'Segredo original' },
          ],
          observacoesPrivadas: [],
        },
      },
    });

    const instanceId = await addNpcToCampaign(
      templateId,
      'campanha-teste',
    );

    await updateNpcTemplate(templateId, {
      name: 'NPC alterado',
      system: {
        localizacao: 'Outro lugar',
        historia: [],
        personalidade: [],
        relacoes: [],
        segredos: {
          informacoesSecretas: [],
          observacoesPrivadas: [],
        },
      },
      portrait: new Blob(['novo retrato'], { type: 'image/png' }),
    });

    const instances = await listCampaignNpcs('campanha-teste');
    const instance = instances.find((item) => item.id === instanceId);

    expect(instance).toBeDefined();
    expect(instance?.name).toBe('NPC de teste');
    expect(instance?.system.localizacao).toBe('Yharnam');
    expect(instance?.system.historia[0]?.content).toBe('História original');
    expect(await instance?.portrait?.text()).toBe('retrato NPC');
  });
});

describe('estrutura do banco de dados v6', () => {
  const tabelasAntigas = [
    'hunters',
    'creatureTemplates',
    'creatureInstances',
    'npcTemplates',
    'npcInstances',
    'equipmentImages',
    'maps',
    'mapMarkers',
  ];

    it('mantém todos os índices compostos necessários aos serviços', () => {
    const verificacoesCompostas = [
      ['catalogCustomizations', '[campaignId+sourceCatalogItemId]'],
      ['inventoryItems', '[campaignId+hunterId]'],
      ['storageAccessRules', '[campaignId+locationId]'],
      ['quickSlots', '[campaignId+hunterId]'],
      ['mapCollectibles', '[campaignId+mapId]'],
      ['mapCollectibleHistory', '[campaignId+hunterId]'],
      ['inventoryNotifications', '[campaignId+userId]'],
      ['syncMetadata', '[campaignId+entityType+entityId]'],
      ['syncMetadata', '[campaignId+status]'],
    ] as const;

    for (const [tabelaNome, indiceNome] of verificacoesCompostas) {
      const tabela = db.table(tabelaNome);
      const indices = tabela.schema.indexes.map(
        (index) => index.name,
      );

      expect(
        indices,
        `Índice ${indiceNome} ausente na tabela ${tabelaNome}`,
      ).toContain(indiceNome);
    }
  });

  const tabelasInventario = [
    'inventoryRecords',
    'catalogItems',
    'catalogCustomizations',
    'inventoryItems',
    'equipmentLoadouts',
    'weaponDetails',
    'attireDetails',
    'runeDetails',
    'hunterStorages',
    'storageAccessRules',
    'storageOperations',
    'quickSlots',
    'quickSlotConfigurations',
    'inventoryHistory',
    'inventoryTransfers',
    'mapCollectibles',
    'mapCollectibleHistory',
    'inventoryNotifications',
    'notificationSoundSettings',
    'syncMetadata',
    'syncConflicts',
    'syncDevices',
  ];

it('utiliza a versão 6 do banco de dados', () => {
  expect(db.verno).toBe(6);
});

  it('preserva todas as tabelas anteriores', () => {
    const tabelasRegistradas = db.tables.map((table) => table.name);

    for (const tabela of tabelasAntigas) {
      expect(tabelasRegistradas).toContain(tabela);
    }
  });

  it('registra todas as tabelas novas do inventário', () => {
    const tabelasRegistradas = db.tables.map((table) => table.name);

    for (const tabela of tabelasInventario) {
      expect(tabelasRegistradas).toContain(tabela);
    }
  });

  it('não possui nomes de tabelas duplicados', () => {
    const nomes = db.tables.map((table) => table.name);

    expect(new Set(nomes).size).toBe(nomes.length);
  });

it('mantém as chaves primárias corretas das tabelas novas', () => {
  for (const nome of tabelasInventario) {
    const tabela = db.table(nome);

    const chaveEsperada =
      nome === 'notificationSoundSettings' ? 'userId' : 'id';

    expect(tabela.schema.primKey.name).toBe(chaveEsperada);
  }
});

  it('mantém os índices principais do inventário', () => {
    const verificacoes = [
      ['inventoryRecords', 'campaignId'],
      ['inventoryRecords', 'hunterId'],
      ['catalogItems', 'category'],
      ['catalogItems', 'status'],
      ['inventoryItems', 'catalogItemId'],
      ['inventoryItems', 'category'],
      ['equipmentLoadouts', 'hunterId'],
      ['weaponDetails', 'inventoryItemId'],
      ['attireDetails', 'inventoryItemId'],
      ['runeDetails', 'inventoryItemId'],
      ['hunterStorages', 'hunterId'],
      ['storageOperations', 'operationId'],
      ['quickSlots', 'type'],
      ['inventoryHistory', 'performedAt'],
      ['inventoryTransfers', 'status'],
      ['mapCollectibles', 'mapId'],
      ['mapCollectibleHistory', 'collectedAt'],
      ['inventoryNotifications', 'createdAt'],
      ['syncMetadata', 'status'],
      ['syncConflicts', 'resolvedAt'],
      ['syncDevices', 'lastSeenAt'],
    ] as const;

    for (const [tabelaNome, indiceNome] of verificacoes) {
      const tabela = db.table(tabelaNome);
      const indices = tabela.schema.indexes.map((index) => index.name);

      expect(indices).toContain(indiceNome);
    }
  });
});
