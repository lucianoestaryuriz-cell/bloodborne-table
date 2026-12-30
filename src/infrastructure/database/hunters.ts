
import type { HunterRecord } from '../../domain/hunter/hunter';
import { db } from './db';

export type NewHunter = Omit<HunterRecord, 'id'> & {
  id?: string;
};

export async function createHunter(
  data: NewHunter,
): Promise<string> {
  const id = data.id ?? crypto.randomUUID();

  const hunter: HunterRecord = {
    ...data,
    id,
  };

  await db.hunters.add(hunter);

  return id;
}

export async function getHunter(
  id: string,
): Promise<HunterRecord | undefined> {
  return db.hunters.get(id);
}

export async function listHunters(): Promise<HunterRecord[]> {
  return db.hunters.orderBy('name').toArray();
}

export async function updateHunter(
  id: string,
  changes: Partial<Omit<HunterRecord, 'id'>>,
): Promise<boolean> {
  const existing = await db.hunters.get(id);

  if (!existing) {
    return false;
  }

  await db.hunters.put({
    ...existing,
    ...changes,
    id,
  });

  return true;
}

export async function deleteHunter(id: string): Promise<void> {
  await db.hunters.delete(id);
}
