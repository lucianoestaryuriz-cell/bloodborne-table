import type {
  NpcTemplate,
  NpcInstance,
} from '../../domain/npc/npc';
import { db } from './db';

type NewNpcTemplate = Omit<NpcTemplate, 'id'>;

function cloneNpc(
  template: NpcTemplate,
  campaignId: string,
): NpcInstance {
  return {
    ...template,
    id: crypto.randomUUID(),
    campaignId,
    sourceTemplateId: template.id,
    portrait: template.portrait?.slice(0, template.portrait.size, template.portrait.type) ?? null,
    system: structuredClone(template.system),
  };
}

export async function createNpcTemplate(
  data: NewNpcTemplate,
): Promise<string> {
  const id = crypto.randomUUID();
  await db.npcTemplates.add({ ...data, id });
  return id;
}

export async function getNpcTemplate(
  id: string,
): Promise<NpcTemplate | undefined> {
  return db.npcTemplates.get(id);
}

export async function listNpcTemplates(): Promise<NpcTemplate[]> {
  return db.npcTemplates.orderBy('name').toArray();
}

export async function updateNpcTemplate(
  id: string,
  changes: Partial<Omit<NpcTemplate, 'id'>>,
): Promise<boolean> {
  return (await db.npcTemplates.update(id, changes)) > 0;
}

export async function deleteNpcTemplate(id: string): Promise<void> {
  await db.npcTemplates.delete(id);
}

export async function addNpcToCampaign(
  templateId: string,
  campaignId: string,
): Promise<string> {
  const template = await db.npcTemplates.get(templateId);

  if (!template) {
    throw new Error('Modelo de NPC não encontrado.');
  }

  const instance = cloneNpc(template, campaignId);
  await db.npcInstances.add(instance);

  return instance.id;
}

export async function listCampaignNpcs(
  campaignId: string,
): Promise<NpcInstance[]> {
  return db.npcInstances
    .where('campaignId')
    .equals(campaignId)
    .toArray();
}

export async function updateCampaignNpc(
  id: string,
  changes: Partial<Omit<NpcInstance, 'id'>>,
): Promise<boolean> {
  return (await db.npcInstances.update(id, changes)) > 0;
}

export async function deleteCampaignNpc(id: string): Promise<void> {
  await db.npcInstances.delete(id);
}
