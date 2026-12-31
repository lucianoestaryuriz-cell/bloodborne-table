
import { supabase } from './client';

export interface CampaignInvite {
  id: string;
  token: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export async function createCampaignInvite(campaignId: string) {
  const { data, error } = await supabase.rpc(
    'create_campaign_invite',
    { p_campaign_id: campaignId },
  );

  if (error) {
    console.error('Erro ao criar convite:', error);
    throw new Error(
      `Erro do Supabase ao criar convite: ${error.message}`,
    );
  }

  const invite = Array.isArray(data) ? data[0] : data;

  if (!invite?.invite_token || !invite?.invite_expires_at) {
    console.error('Retorno inesperado ao criar convite:', data);

    throw new Error(
      'O Supabase respondeu, mas não retornou os dados do convite.',
    );
  }

  return {
    token: invite.invite_token,
    expiresAt: invite.invite_expires_at,
  };
}

export async function listCampaignInvites(
  campaignId: string,
): Promise<CampaignInvite[]> {
  const { data, error } = await supabase.rpc(
    'list_campaign_invites',
    { p_campaign_id: campaignId },
  );

  if (error) {
    console.error('Erro ao listar convites:', error);
    throw error;
  }

  return (data ?? []).map((invite: {
    invite_id: string;
    invite_token: string;
    invite_created_at: string;
    invite_expires_at: string;
    invite_revoked_at: string | null;
  }) => ({
    id: invite.invite_id,
    token: invite.invite_token,
    createdAt: invite.invite_created_at,
    expiresAt: invite.invite_expires_at,
    revokedAt: invite.invite_revoked_at,
  }));
}

export async function joinCampaignWithInvite(token: string) {
  const { data, error } = await supabase.rpc(
    'join_campaign_with_invite',
    { p_token: token },
  );

  if (error) {
    console.error('Erro ao entrar na campanha:', error);
    throw error;
  }

  return data;
}

export async function revokeCampaignInvite(inviteId: string) {
  const { data, error } = await supabase.rpc(
    'revoke_campaign_invite',
    { p_invite_id: inviteId },
  );

  if (error) {
    console.error('Erro ao revogar convite:', error);
    throw error;
  }

  return data;
}
