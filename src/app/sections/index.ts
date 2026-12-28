export const sections = [
  { id: 'painel', label: 'Painel do Mestre' },
  { id: 'cacadores', label: 'Caçadores' },
  { id: 'criaturas', label: 'Criaturas' },
  { id: 'npcs', label: 'NPCs' },
  { id: 'mapas', label: 'Mapas' },
  { id: 'bibliotecas', label: 'Bibliotecas' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'equipamentos', label: 'Equipamentos' },
  { id: 'configuracoes', label: 'Configurações' },
] as const;

export type SectionId = (typeof sections)[number]['id'];
