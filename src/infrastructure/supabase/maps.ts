
import { supabase } from './client';

export type MapMarkerCategory =
  | 'regiao'
  | 'npc'
  | 'chefe'
  | 'masmorra'
  | 'atalho'
  | 'secreto'
  | 'tesouro'
  | 'perigo';

export interface CampaignMap {
  id: string;
  campaign_id: string;
  created_by: string;
  name: string;
  description: string;
  image_path: string;
  width: number;
  height: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CampaignMapMarker {
  id: string;
  map_id: string;
  name: string;
  description: string;
  x: number;
  y: number;
  category: MapMarkerCategory;
  created_at: string;
}

export async function listCampaignMaps(
  campaignId: string,
): Promise<CampaignMap[]> {
  const { data, error } = await supabase
    .from('maps')
    .select('*')
    .eq('campaign_id', campaignId)
    .order('name');

  if (error) throw error;

  return (data ?? []) as CampaignMap[];
}

export async function getCampaignMap(
  mapId: string,
): Promise<CampaignMap | null> {
  const { data, error } = await supabase
    .from('maps')
    .select('*')
    .eq('id', mapId)
    .maybeSingle();

  if (error) throw error;

  return (data ?? null) as CampaignMap | null;
}

// Criar mapa com caminho temporário.
export async function createCampaignMap(
  campaignId: string,
  map: {
    name: string;
    description: string;
    width: number;
    height: number;
  },
): Promise<string> {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;

  if (!user) {
    throw new Error('Você precisa estar conectado.');
  }

  const { data, error } = await supabase
    .from('maps')
    .insert({
      campaign_id: campaignId,
      created_by: user.id,
      name: map.name,
      description: map.description,
      image_path: 'pending',
      width: map.width,
      height: map.height,
    })
    .select('id')
    .single();

  if (error) throw error;

  return data.id;
}

// Atualizar caminho definitivo da imagem.
export async function setCampaignMapImagePath(
  mapId: string,
  imagePath: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('maps')
    .update({ image_path: imagePath })
    .eq('id', mapId)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error(
      'Não foi possível atualizar a imagem do mapa.',
    );
  }
}

export async function setCampaignMapPublished(
  mapId: string,
  published: boolean,
): Promise<void> {
  const { data, error } = await supabase
    .from('maps')
    .update({ published })
    .eq('id', mapId)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Não foi possível alterar a publicação do mapa.');
  }
}

export async function deleteCampaignMap(
  mapId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('maps')
    .delete()
    .eq('id', mapId)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Não foi possível excluir o mapa.');
  }
}

export async function listCampaignMapMarkers(
  mapId: string,
): Promise<CampaignMapMarker[]> {
  const { data, error } = await supabase
    .from('map_markers')
    .select('*')
    .eq('map_id', mapId)
    .order('created_at');

  if (error) throw error;

  return (data ?? []) as CampaignMapMarker[];
}

export async function createCampaignMapMarker(
  marker: Omit<CampaignMapMarker, 'id' | 'created_at'>,
): Promise<string> {
  const { data, error } = await supabase
    .from('map_markers')
    .insert(marker)
    .select('id')
    .single();

  if (error) throw error;

  return data.id;
}

export async function updateCampaignMapMarker(
  markerId: string,
  changes: Partial<
    Pick<
      CampaignMapMarker,
      'name' | 'description' | 'category'
    >
  >,
): Promise<void> {
  const { data, error } = await supabase
    .from('map_markers')
    .update(changes)
    .eq('id', markerId)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Não foi possível atualizar o marcador.');
  }
}

export async function deleteCampaignMapMarker(
  markerId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('map_markers')
    .delete()
    .eq('id', markerId)
    .select('id')
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw new Error('Não foi possível excluir o marcador.');
  }
}
