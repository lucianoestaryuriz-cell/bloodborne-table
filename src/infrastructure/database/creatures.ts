import type {
  CreatureTemplate,
  CreatureInstance,
} from '../../domain/creature/creature';
import { db } from './db';

type NewCreatureTemplate = Omit<CreatureTemplate, 'id'>;

function cloneCreature(
  template: CreatureTemplate,
  campaignId: string,
): CreatureInstance {
  return {
    ...template,
    id: crypto.randomUUID(),
    campaignId,
    sourceTemplateId: template.id,
    portrait: template.portrait?.slice(0, template.portrait.size, template.portrait.type) ?? null,
    system: structuredClone(template.system),
  };
}

export async function createCreatureTemplate(
  data: NewCreatureTemplate,
): Promise<string> {
  const id = crypto.randomUUID();
  await db.creatureTemplates.add({ ...data, id });
  return id;
}

export async function getCreatureTemplate(
  id: string,
): Promise<CreatureTemplate | undefined> {
  return db.creatureTemplates.get(id);
}

export async function listCreatureTemplates(): Promise<CreatureTemplate[]> {
  return db.creatureTemplates.orderBy('name').toArray();
}

export async function updateCreatureTemplate(
  id: string,
  changes: Partial<Omit<CreatureTemplate, 'id'>>,
): Promise<boolean> {
  return (await db.creatureTemplates.update(id, changes)) > 0;
}

export async function deleteCreatureTemplate(id: string): Promise<void> {
  await db.creatureTemplates.delete(id);
}

export async function addCreatureToCampaign(
  templateId: string,
  campaignId: string,
): Promise<string> {
  const template = await db.creatureTemplates.get(templateId);

  if (!template) {
    throw new Error('Modelo de criatura não encontrado.');
  }

  const instance = cloneCreature(template, campaignId);
  await db.creatureInstances.add(instance);

  return instance.id;
}

export async function listCampaignCreatures(
  campaignId: string,
): Promise<CreatureInstance[]> {
  return db.creatureInstances
    .where('campaignId')
    .equals(campaignId)
    .toArray();
}

export async function updateCampaignCreature(
  id: string,
  changes: Partial<Omit<CreatureInstance, 'id'>>,
): Promise<boolean> {
  return (await db.creatureInstances.update(id, changes)) > 0;
}

export async function deleteCampaignCreature(id: string): Promise<void> {
  await db.creatureInstances.delete(id);
}
