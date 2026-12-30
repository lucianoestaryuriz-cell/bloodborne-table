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
