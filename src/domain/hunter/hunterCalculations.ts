

import type {
  AttributeName,
  HunterRecord,
  HunterEquipment,
  HunterEquipmentItem,
  SkillName,
} from './hunter';

import {
  ATTRIBUTE_NAMES,
  SKILL_NAMES,
} from './hunter';

import {
  ABILITIES,
  CLASSES,
  LINEAGES,
  ORIGINS,
  RACES,
} from './hunterOptions';

export type CalculatedAttribute = {
  base: number;
  racialBonus: number;
  originBonus: number;
  total: number;
  modifier: number;
};

export type CalculatedSkill = {
  training: number;
  manualBonus: number;
  racialBonus: number;
  originBonus: number;
  total: number;
  proficient: boolean;
};

export type HunterCalculations = {
  attributes: Record<AttributeName, CalculatedAttribute>;
  skills: Record<SkillName, CalculatedSkill>;
};

export function calculateAttributeModifier(value: number): number {
  return Math.floor((value - 10) / 2);
}

export function calculateHunter(
  hunter: HunterRecord,
): HunterCalculations {
  const identity = hunter.system.identidade;

  const race = RACES.find(
    (option) => option.name === identity.raca,
  );

  const origin = ORIGINS.find(
    (option) => option.name === identity.origem,
  );

  const hunterClass = CLASSES.find(
    (option) => option.name === identity.classe,
  );

  // Bônus raciais de atributos
  const attributeBonuses: Partial<
    Record<AttributeName, number>
  > = race?.humanBonus
    ? {}
    : race?.attributeBonuses ?? {};

  // Bônus especiais dos Humanos
  if (race?.humanBonus) {
    const humanAttributes = new Set<AttributeName>();

    if (identity.humanoAtributo1) {
      humanAttributes.add(identity.humanoAtributo1);
    }

    if (identity.humanoAtributo2) {
      humanAttributes.add(identity.humanoAtributo2);
    }

    for (const attribute of humanAttributes) {
      attributeBonuses[attribute] = 1;
    }
  }

  // Bônus racial de perícia
const racialSkillBonus: Partial<Record<SkillName, number>> = {};

if (race?.humanBonus && hunter.system.identidade.humanoPericia) {
  racialSkillBonus[hunter.system.identidade.humanoPericia] = 2;
}

  // Bônus de origem
  const originSkillBonus: Partial<
    Record<SkillName, number>
  > = {};

  if (origin) {
    originSkillBonus[origin.skill] = origin.bonus;
  }

// Atributos calculados
const attributes = Object.fromEntries(
  ATTRIBUTE_NAMES.map((key) => {
    const base =
      race?.baseAttributes[key] ??
      hunter.system.atributos[key].valor;

    const racialBonus = attributeBonuses[key] ?? 0;
    const originBonus = origin?.attributeBonuses[key] ?? 0;

    const total = base + racialBonus + originBonus;

    return [
      key,
      {
        base,
        racialBonus,
        originBonus,
        total,
        modifier: calculateAttributeModifier(total),
      },
    ];
  }),
) as Record<AttributeName, CalculatedAttribute>;

  // Perícias calculadas
  const skills = Object.fromEntries(
    SKILL_NAMES.map((key) => {
      const skill = hunter.system.pericias[key];

      const training = skill.treinamento;
      const manualBonus = skill.bonus;
      const racialBonus = racialSkillBonus[key] ?? 0;
      const skillOriginBonus = originSkillBonus[key] ?? 0;

      const total =
        training +
        manualBonus +
        racialBonus +
        skillOriginBonus;

      const proficient =
        hunterClass?.proficiencies.includes(key) ?? false;

      return [
        key,
        {
          training,
          manualBonus,
          racialBonus,
          originBonus: skillOriginBonus,
          total,
          proficient,
        },
      ];
    }),
  ) as Record<SkillName, CalculatedSkill>;

  return {
    attributes,
    skills,
  };
}

// Retorna as habilidades automáticas da ficha.
export function getAutomaticHunterAbilities(
  hunter: HunterRecord,
) {
  const identity = hunter.system.identidade;

  const race = RACES.find(
    (option) => option.name === identity.raca,
  );

  const selectedVariation = race?.variacoes.find(
    (variation) =>
      variation.id === identity.variacaoRacial ||
      variation.name === identity.variacaoRacial,
  );

  const hunterClass = CLASSES.find(
    (option) => option.name === identity.classe,
  );

  const origin = ORIGINS.find(
    (option) => option.name === identity.origem,
  );

  const lineage = LINEAGES.find(
    (option) => option.name === identity.linhagem,
  );

  // Mantém habilidades automáticas antigas,
  // exceto as raciais, que agora vêm diretamente de RACES.
  const otherAbilities = ABILITIES.filter((ability) => {
    switch (ability.fonte) {
      case 'raca':
        return false;

      case 'classe':
        return ability.fonteId === hunterClass?.id;

      case 'subclasse':
        return ability.fonteId === identity.subclasse;

      case 'linhagem':
        return ability.fonteId === lineage?.id;

      case 'origem':
        return ability.fonteId === origin?.id;

      default:
        return false;
    }
  });

  // Habilidades raciais da raça e da variação escolhida.
  const racialAbilities = [
    ...(race ? [race.passiva] : []),
    ...(selectedVariation
      ? [
          selectedVariation.passiva,
          selectedVariation.ativa,
        ]
      : []),
  ];

  return [
    ...otherAbilities,
    ...racialAbilities,
  ];
}

// Monta o kit automático da classe selecionada.

// Monta o kit automático da classe selecionada.
export function getAutomaticHunterEquipment(
  hunter: HunterRecord,
): HunterEquipment {
  const identity = hunter.system.identidade;

  const hunterClass = CLASSES.find(
    (option) => option.name === identity.classe,
  );

  const equipment: HunterEquipment = {
    arma: [],
    armadura: [],
    consumivel: [],
    ferramenta: [],
    diversos: [],
  };

  if (!hunterClass) {
    return equipment;
  }

  for (const item of hunterClass.equipamentos) {
    const equipmentItem: HunterEquipmentItem = {
      id: item.id,
      nome: item.nome,
      descricao: item.descricao,
      imagem: null,
      imagemUrl: item.imagem,
      quantidade: item.quantidade,
      automatico: true,
      origem: hunterClass.name,

      dadosArma: item.dadosArma,
      dadosArmadura: item.dadosArmadura,
      dadosConsumivel: item.dadosConsumivel,
      dadosFerramenta: item.dadosFerramenta,
    };

    equipment[item.categoria].push(equipmentItem);
  }

  return equipment;
}
