
import { supabase } from './client';

export type CampaignRole = 'master' | 'player';

export async function getCampaignRole(
  campaignId: string,
): Promise<CampaignRole | null> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Você precisa estar conectado.');
  }

  const { data, error } = await supabase
    .from('memberships')
    .select('role')
    .eq('campaign_id', campaignId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) throw error;

  if (!data) return null;

  if (data.role === 'master') return 'master';

  if (data.role === 'player') return 'player';

  return null;
}
