
import type { MapRecord } from '../../domain/map/map';
import { db } from './db';


type NewMap = Omit<MapRecord, 'id' | 'createdAt' | 'updatedAt'>;

export async function createMap(data: NewMap): Promise<string> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.maps.add({
    ...data,
    id,
    createdAt: now,
    updatedAt: now,
  });

  return id;
}

export async function getMap(
  id: string,
): Promise<MapRecord | undefined> {
  return db.maps.get(id);
}

export async function listMaps(): Promise<MapRecord[]> {
  return db.maps.orderBy('name').toArray();
}

export async function updateMap(
  id: string,
  changes: Partial<Omit<MapRecord, 'id' | 'createdAt'>>,
): Promise<boolean> {
  return (
    await db.maps.update(id, {
      ...changes,
      updatedAt: new Date().toISOString(),
    })
  ) > 0;
}

export async function deleteMap(id: string): Promise<void> {
  await db.maps.delete(id);
}
