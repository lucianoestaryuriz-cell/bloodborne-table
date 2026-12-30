
import type { BaseRecord, RichTextSection } from '../shared/common';

export const ATTRIBUTE_NAMES = [
  'forca',
  'destreza',
  'vitalidade',
  'tenacidade',
  'instinto',
  'conhecimento',
  'vontade',
] as const;

export type AttributeName = (typeof ATTRIBUTE_NAMES)[number];

export const SKILL_NAMES = [
  'atletismo',
  'luta',
  'acrobacia',
  'furtividade',
  'pontaria',
  'arrombamento',
  'resistencia',
  'medicina',
  'investigacao',
  'ocultismo',
  'religiao',
  'intimidacao',
  'vontade',
  'percepcao',
  'sobrevivencia',
  'intuicao',
  'etiqueta',
  'armasDeFogo',
  'oficios',
] as const;

export type SkillName = (typeof SKILL_NAMES)[number];

export interface HunterAttribute {
  valor: number;
}

export interface HunterSkill {
  treinamento: number;
  bonus: number;
  observacoes: string;
}

export interface HunterHistoryEntry {
  data: string;
  grau: string;
  experiencia: string;
  descricao: string;
}
export type HunterAbilityType =
  | 'passiva'
  | 'ativa'
  | 'reacao'
  | 'especial';

export interface HunterAbility {
  id: string;
  nome: string;
  descricao: string;
  tipo: HunterAbilityType;
  custo: string;
  requisitos: string;
  efeito: string;
  duracao: string;
  origem: string;
}


export interface HunterWeaponData {
  dano: string;
  tipoDano: string;
  alcance: string;
  escalonamento: string;
  requisitos: string;
  efeitos: string;
}

export interface HunterArmorData {
  defesa: number;
  resistenciaFisica: string;
  resistenciaCorte: string;
  resistenciaPerfuracao: string;
  resistenciaArcana: string;
  resistenciaFogo: string;
  resistenciaRaio: string;
  efeitos: string;
}

export interface HunterConsumableData {
  efeito: string;
  recuperacao: string;
  duracao: string;
  quantidadePorUso: number;
}

export interface HunterToolData {
  custo: string;
  efeito: string;
  requisitos: string;
  duracao: string;
}

export interface HunterEquipmentItem {
  id: string;
  nome: string;
  descricao: string;
  imagem?: Blob | null;
  imagemUrl?: string;
  quantidade: number;
  automatico: boolean;
  origem: string;
  dadosArma?: HunterWeaponData;
  dadosArmadura?: HunterArmorData;
  dadosConsumivel?: HunterConsumableData;
  dadosFerramenta?: HunterToolData;
}

export type HunterEquipmentEntry =
  | string
  | HunterEquipmentItem;


export interface HunterEquipment {
  arma: HunterEquipmentEntry[];
  armadura: HunterEquipmentEntry[];
  consumivel: HunterEquipmentEntry[];
  ferramenta: HunterEquipmentEntry[];
  diversos: HunterEquipmentEntry[];
}


export interface HunterRecord extends BaseRecord {
  system: {
    identidade: {
      raca: string;
      variacaoRacial?: string;
      classe: string;
      subclasse: string;
      linhagem: string;
      origem: string;
      idade: string;
      humanoAtributo1?: AttributeName;
humanoAtributo2?: AttributeName;
humanoPericia?: SkillName;
    };

atributos: Record<AttributeName, HunterAttribute>;
pericias: Record<SkillName, HunterSkill>;

habilidadesAprendidas: HunterAbility[];

pv: { value: number; max: number };
pe: { value: number; max: number };
recursosInicializados?: boolean;

    defesa: number;
    ecos: number;
    movimento: string;

    equipamentos: HunterEquipment;

    personalidade: {
      arquetipo: string;
      virtude: string;
      defeito: string;
      motivacao: string;
      medo: string;
      conviccao: string;
      segredo: string;
    };

    sobrenatural: {
      percepcaoProibida: string;
      perturbacao: string;
      contaminacao: string;
    };

    grau: number;
    experiencia: number;
    historico: HunterHistoryEntry[];
    secoesExtras: RichTextSection[];

  };
}
