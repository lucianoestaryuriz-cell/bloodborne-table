
import { db } from './db';


export async function saveEquipmentImage(
  equipmentId: string,
  imagem: Blob,
): Promise<void> {
  await db.equipmentImages.put({
    id: equipmentId,
    imagem,
  });
}

export async function getEquipmentImage(
  equipmentId: string,
): Promise<Blob | null> {
  const registro = await db.equipmentImages.get(equipmentId);

  return registro?.imagem ?? null;
}

export async function deleteEquipmentImage(
  equipmentId: string,
): Promise<void> {
  await db.equipmentImages.delete(equipmentId);
}
