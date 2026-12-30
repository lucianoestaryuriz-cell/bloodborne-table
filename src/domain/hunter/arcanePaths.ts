
export type ArcanePathId =
  | 'memoria'
  | 'medo'
  | 'vontade'
  | 'vazio'
  | 'vida';

export interface ArcanePath {
  id: ArcanePathId;
  nome: string;
  principio: string;
  descricao: string;
  afinidades: string[];
  manifestacoes: string[];
}

export const ARCANE_PATHS: ArcanePath[] = [
  {
    id: 'memoria',
    nome: 'Memória',
    principio: 'O que já existiu nunca desaparece completamente.',
    descricao:
      'Ligada aos acontecimentos, lembranças, registros e vestígios deixados pelo passado.',
    afinidades: [
      'Busca por respostas sobre o passado',
      'Valorização de lembranças e registros',
      'Interesse por conhecimentos esquecidos',
      'Investigação de mistérios e vestígios',
    ],
    manifestacoes: [
      'Revelar informações ocultas',
      'Investigar ecos de acontecimentos antigos',
      'Recuperar lembranças esquecidas',
    ],
  },
  {
    id: 'medo',
    nome: 'Medo',
    principio: 'Aquilo que a mente não consegue compreender.',
    descricao:
      'Relacionado aos instintos, percepções, inseguranças e reações profundas da consciência.',
    afinidades: [
      'Instintos aguçados',
      'Sensibilidade às ameaças',
      'Interesse pela mente e pelas percepções',
      'Compreensão das inseguranças e temores',
    ],
    manifestacoes: [
      'Influenciar percepções',
      'Provocar hesitação',
      'Ocultar presenças',
      'Explorar temores',
    ],
  },
  {
    id: 'vontade',
    nome: 'Vontade',
    principio: 'A força que resiste à realidade.',
    descricao:
      'Representa determinação, resistência mental e imposição da própria existência.',
    afinidades: [
      'Determinação diante das adversidades',
      'Resistência à influência externa',
      'Perseverança',
      'Necessidade de manter o próprio controle',
    ],
    manifestacoes: [
      'Fortalecer a si mesmo',
      'Resistir a influências externas',
      'Impor determinação sobre situações',
    ],
  },
  {
    id: 'vazio',
    nome: 'Vazio',
    principio: 'Aquilo que existe onde nada deveria existir.',
    descricao:
      'Representa ausência, silêncio, ocultação e distorção.',
    afinidades: [
      'Interesse pelo desconhecido',
      'Valorização do silêncio e da discrição',
      'Ocultação da própria presença',
      'Fascínio pelos limites da existência',
    ],
    manifestacoes: [
      'Ocultar manifestações',
      'Interromper influências',
      'Manipular aspectos difíceis de perceber',
    ],
  },
  {
    id: 'vida',
    nome: 'Vida',
    principio: 'A força que mantém a existência.',
    descricao:
      'Relacionada à vitalidade, transformação, recuperação e processos que sustentam os seres vivos.',
    afinidades: [
      'Preservação da existência',
      'Interesse pelo corpo e pelo sangue',
      'Valorização da recuperação',
      'Fascínio pela transformação dos seres vivos',
    ],
    manifestacoes: [
      'Restaurar condições físicas',
      'Fortalecer organismos',
      'Influenciar processos vitais',
    ],
  },
];

export function getArcanePath(id: ArcanePathId) {
  return ARCANE_PATHS.find((path) => path.id === id);
}
