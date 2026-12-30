import type { BaseRecord, RichTextSection } from '../shared/common';

export interface NpcRelationship {
  nome: string;
  relacao: string;
  notas: string;
}

export interface NpcData {
  localizacao: string;

  historia: RichTextSection[];
  personalidade: RichTextSection[];

  relacoes: NpcRelationship[];

  segredos: {
    informacoesSecretas: RichTextSection[];
    observacoesPrivadas: RichTextSection[];
  };
}

export interface NpcTemplate extends BaseRecord {
  system: NpcData;
}

export interface NpcInstance extends NpcTemplate {
  campaignId: string;
  sourceTemplateId: string;
}
