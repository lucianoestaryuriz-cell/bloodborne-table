import type { HunterRecord } from '../../domain/hunter/hunter';
import { supabase } from './client';

export interface CampaignHunter {
  id: string;
  name: string;
  owner_id: string;
  system: HunterRecord['system'];
}

export async function listCampaignHunters(
  campaignId: string,
): Promise<CampaignHunter[]> {
  const { data, error } = await supabase
    .from('hunters')
    .select('id, name, owner_id, system')
    .eq('campaign_id', campaignId)
    .order('name');

  if (error) throw error;

  return (data ?? []) as CampaignHunter[];
}

export async function createCampaignHunter(
  campaignId: string,
  hunter: Omit<HunterRecord, 'id'>,
): Promise<string> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Você precisa estar conectado.');

  const id = crypto.randomUUID();

  const { error } = await supabase.from('hunters').insert({
    id,
    campaign_id: campaignId,
    owner_id: user.id,
    name: hunter.name,
    system: hunter.system,
    portrait_path: null,
  });

  if (error) throw error;

  return id;
}

export async function updateCampaignHunter(
  campaignId: string,
  hunter: HunterRecord,
): Promise<void> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Você precisa estar conectado.');

  const { data, error } = await supabase
    .from('hunters')
    .update({
      name: hunter.name,
      system: hunter.system,
      updated_at: new Date().toISOString(),
    })
    .eq('id', hunter.id)
    .eq('campaign_id', campaignId)
    .eq('owner_id', user.id)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
      'Não foi possível atualizar a ficha. Verifique se ela pertence à sua conta.',
    );
  }
}

export async function deleteCampaignHunter(
  campaignId: string,
  hunterId: string,
): Promise<void> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Você precisa estar conectado.');

  const { data, error } = await supabase
    .from('hunters')
    .delete()
    .eq('id', hunterId)
    .eq('campaign_id', campaignId)
    .eq('owner_id', user.id)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Não foi possível excluir esta ficha.');
  }
}

export async function addExistingHunterToCampaign(
  campaignId: string,
  hunter: HunterRecord,
): Promise<void> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error('Você precisa estar conectado.');

  const { error } = await supabase.from('hunters').insert({
    id: hunter.id,
    campaign_id: campaignId,
    owner_id: user.id,
    name: hunter.name,
    system: hunter.system,
    portrait_path: null,
  });

  if (error) {
    console.error('Detalhes do erro Supabase:', {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });

    throw new Error(`[${error.code}] ${error.message} ${error.details ?? ''}`);
  }
}