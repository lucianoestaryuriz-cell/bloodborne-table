
import type { MapMarkerRecord } from '../../domain/map/map';
import { db } from './db';

type NewMapMarker = Omit<MapMarkerRecord, 'id' | 'createdAt'>;

export async function createMapMarker(
  data: NewMapMarker,
): Promise<string> {
  const id = crypto.randomUUID();

  await db.mapMarkers.add({
    ...data,
    id,
    createdAt: new Date().toISOString(),
  });

  return id;
}

export async function listMapMarkers(
  mapId: string,
): Promise<MapMarkerRecord[]> {
  return db.mapMarkers
    .where('mapId')
    .equals(mapId)
    .sortBy('createdAt');
}

export async function deleteMapMarker(id: string): Promise<void> {
  await db.mapMarkers.delete(id);
}

export async function updateMapMarker(
  id: string,
changes: Partial<
  Pick<MapMarkerRecord, 'name' | 'description' | 'category'>
>,
): Promise<boolean> {
  return (await db.mapMarkers.update(id, changes)) > 0;
}
