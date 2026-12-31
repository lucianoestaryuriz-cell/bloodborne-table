export const sections = [
  { id: 'painel', label: 'Painel do Mestre' },
  { id: 'cacadores', label: 'Caçadores' },
  { id: 'mapas', label: 'Mapas' },
  { id: 'catalogo', label: 'Catálogo' },
  { id: 'equipamentos', label: 'Equipamentos' },
  { id: 'npcs', label: 'NPCs' },
  { id: 'criaturas', label: 'Criaturas' },
  { id: 'inventario', label: 'Inventário' },
  { id: 'criador-personagem', label: 'Criador de Personagem' },
] as const;

export type SectionId = (typeof sections)[number]['id'];