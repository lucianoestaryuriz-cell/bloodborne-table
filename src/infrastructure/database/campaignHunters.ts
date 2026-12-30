
import type { HunterRecord } from '../../domain/hunter/hunter';
import { supabase } from '../supabase/client';

export interface CampaignHunter {
  id: string;
  campaign_id: string;
  owner_id: string;
  name: string;
  system: HunterRecord['system'];
  portrait_path: string | null;
  created_at: string;
  updated_at: string;
}

const HUNTER_FIELDS =
  'id, campaign_id, owner_id, name, system, portrait_path, created_at, updated_at';

export async function listCampaignHunters(
  campaignId: string,
): Promise<CampaignHunter[]> {
  const { data, error } = await supabase
    .from('hunters')
    .select(HUNTER_FIELDS)
    .eq('campaign_id', campaignId)
    .order('name');

  if (error) throw error;

  return (data ?? []) as CampaignHunter[];
}

export async function createCampaignHunter(
  campaignId: string,
  ownerId: string,
  hunter: HunterRecord,
): Promise<CampaignHunter> {
  const { data, error } = await supabase
    .from('hunters')
    .insert({
      id: hunter.id,
      campaign_id: campaignId,
      owner_id: ownerId,
      name: hunter.name,
      system: hunter.system,
      portrait_path: null,
    })
    .select(HUNTER_FIELDS)
    .single();

  if (error) throw error;

  return data as CampaignHunter;
}

export async function updateCampaignHunter(
  campaignId: string,
  ownerId: string,
  hunter: HunterRecord,
): Promise<void> {
  const { data, error } = await supabase
    .from('hunters')
    .update({
      name: hunter.name,
      system: hunter.system,
      updated_at: new Date().toISOString(),
    })
    .eq('id', hunter.id)
    .eq('campaign_id', campaignId)
    .eq('owner_id', ownerId)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
      'Não foi possível salvar a ficha. Verifique se ela pertence à sua conta.',
    );
  }
}
