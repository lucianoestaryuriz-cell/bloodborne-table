
export interface MapRecord {
  id: string;
  name: string;
  description: string;
  image: Blob;
  width: number;
  height: number;
  createdAt: string;
  updatedAt: string;
}

export type MapMarkerCategory =
  | 'regiao'
  | 'npc'
  | 'chefe'
  | 'masmorra'
  | 'atalho'
  | 'secreto'
  | 'tesouro'
  | 'perigo';

export interface MapMarkerRecord {
  id: string;
  mapId: string;
  name: string;
  description: string;
  x: number;
  y: number;
  createdAt: string;
  category?: MapMarkerCategory;
}
