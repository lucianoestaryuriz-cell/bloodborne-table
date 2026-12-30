import type { BaseRecord, RichTextSection } from '../shared/common';

export interface CreatureData {
  categoria: string;

  pv: {
    value: number;
    max: number;
  };

  defesa: number;
  movimento: string;
  ecos: number;
  comportamento: string;

  habilidades: RichTextSection[];

  resistencias: string;
  vulnerabilidades: string;

  mestre: {
    observacoesPrivadas: RichTextSection[];
  };
}

export interface CreatureTemplate extends BaseRecord {
  system: CreatureData;
}

export interface CreatureInstance extends CreatureTemplate {
  campaignId: string;
  sourceTemplateId: string;
}
