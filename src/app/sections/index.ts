export const sections = [
  { id: 'painel', label: 'Painel do Mestre' },
  { id: 'cacadores', label: 'Caçadores' },
  { id: 'mapas', label: 'Mapas' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'equipamentos', label: 'Equipamentos' },
] as const;

export type SectionId = (typeof sections)[number]['id'];