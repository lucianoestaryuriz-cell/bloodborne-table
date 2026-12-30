
import { supabase } from './client';

const BUCKET = 'campaign-maps';
const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

// Enviar imagem de um mapa.
export async function uploadCampaignMapImage(
  campaignId: string,
  mapId: string,
  file: File,
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(
      'Formato inválido. Use JPG, PNG ou WEBP.',
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      'A imagem não pode ultrapassar 20 MB.',
    );
  }

  const extension =
    file.type === 'image/jpeg'
      ? 'jpg'
      : file.type === 'image/png'
        ? 'png'
        : 'webp';

  const fileName = `${crypto.randomUUID()}.${extension}`;

  const path = `${campaignId}/${mapId}/${fileName}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      upsert: false,
      contentType: file.type,
    });

  if (error) throw error;

  return path;
}

// Gerar endereço temporário para visualizar a imagem.
export async function getCampaignMapImageUrl(
  imagePath: string,
  expiresIn = 3600,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(imagePath, expiresIn);

  if (error) throw error;

  return data.signedUrl;
}

// Excluir imagem do Storage.
export async function deleteCampaignMapImage(
  imagePath: string,
): Promise<void> {
  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([imagePath]);

  if (error) throw error;
}
