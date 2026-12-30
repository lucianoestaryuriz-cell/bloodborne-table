  // ==========================================
  // IMAGENS — ARMAS
  // ==========================================

  import cuteloSerradoImage from '../../assets/equipment/weapons/cutelo-serrado.png';
  import pistolaCacadorImage from '../../assets/equipment/weapons/pistola-cacador.png';
  import kirkhammerImage from '../../assets/equipment/weapons/kirkhammer.png';
  import bacamarteCacadorImage from '../../assets/equipment/weapons/bacamarte-cacador.png';
  import laminasMisericordiaImage from '../../assets/equipment/weapons/laminas-misericordia.png';
  import pistolaRepeticaoImage from '../../assets/equipment/weapons/pistola-repeticao.png';
  import bengalaRosarioImage from '../../assets/equipment/weapons/bengala-rosario.png';
  import evelynImage from '../../assets/equipment/weapons/evelyn.png';
  import chikageImage from '../../assets/equipment/weapons/chikage.png';
  import reiterpallaschImage from '../../assets/equipment/weapons/reiterpallasch.png';
  import pistolaCainhurstImage from '../../assets/equipment/weapons/pistola-cainhurst.png';
  import lancaChamasImage from '../../assets/equipment/weapons/lanca-chamas.png';

  // ==========================================
  // IMAGENS — ARMADURAS
  // ==========================================

  import trajeCacadorImage from '../../assets/equipment/armor/traje-cacador.png';
  import trajeCarrascoImage from '../../assets/equipment/armor/traje-carrasco.png';
  import trajeCorvoImage from '../../assets/equipment/armor/traje-corvo.png';
  import trajeCainhurstPistoleiroImage from '../../assets/equipment/armor/traje-cainhurst-pistoleiro.png';
  import trajeCoroImage from '../../assets/equipment/armor/traje-coro.png';
  import trajeCavaleiroCainhurstImage from '../../assets/equipment/armor/traje-cavaleiro-cainhurst.png';

  // ==========================================
  // IMAGENS — CONSUMÍVEIS
  // ==========================================

  import frascoSangueImage from '../../assets/equipment/consumables/frasco-sangue.png';
  import coquetelMolotovImage from '../../assets/equipment/consumables/coquetel-molotov.png';
  import balasMercurioImage from '../../assets/equipment/consumables/balas-mercurio.png';
  import facasEnvenenadasImage from '../../assets/equipment/consumables/facas-envenenadas.png';
  import cinzasMedulaImage from '../../assets/equipment/consumables/cinzas-medula.png';

  import type {
    AttributeName,
    HunterAbility,
    HunterWeaponData,
    HunterArmorData,
    HunterConsumableData,
    HunterToolData,
    SkillName,
  } from './hunter';

  export type RaceVariationOption = {
    id: string;
    name: string;
    descricao: string;
    historia: string;
    passiva: HunterAbility;
    ativa: HunterAbility;
  };

  export type RaceOption = {
    id: string;
    name: string;
    descricao: string;
    historia: string;

    basePV: number;
    basePE: number;
    baseAttributes: Record<AttributeName, number>;

    attributeBonuses: Partial<Record<AttributeName, number>>;
    passiva: HunterAbility;
    variacoes: RaceVariationOption[];
    humanBonus?: boolean;
  };

  export type ClassEquipment = {
    id: string;
    nome: string;
    descricao: string;
    categoria:
      | 'arma'
      | 'armadura'
      | 'consumivel'
      | 'ferramenta'
      | 'diversos';
    quantidade: number;
    imagem?: string;
    dadosArma?: HunterWeaponData;
    dadosArmadura?: HunterArmorData;
    dadosConsumivel?: HunterConsumableData;
    dadosFerramenta?: HunterToolData;
  };

  export type ClassOption = {
    id: string;
    name: string;
    pvBase: number;
    peBase: number;
    proficiencies: SkillName[];
    subclasses: string[];
    equipamentos: ClassEquipment[];
  };

  export type OriginOption = {
    id: string;
    name: string;
    skill: SkillName;
    bonus: number;
    attributeBonuses: Partial<Record<AttributeName, number>>;
  };

  // ==========================================
  // CONSUMÍVEIS PADRONIZADOS
  // ==========================================

  function bloodVials(id: string): ClassEquipment {
    return {
      id,
      imagem: frascoSangueImage,
      nome: 'Frascos de Sangue',
      descricao:
        'Pequenos recipientes contendo sangue preparado para uso medicinal. São indispensáveis durante as caçadas, permitindo recuperar as forças e continuar enfrentando os perigos de Yharnam.',
      categoria: 'consumivel',
      quantidade: 3,
      dadosConsumivel: {
        efeito: 'Recupera 2d8 PV.',
        recuperacao: '2d8 PV',
        duracao: 'Instantânea',
        quantidadePorUso: 1,
      },
    };
  }

  function molotovs(id: string): ClassEquipment {
    return {
      id,
      imagem: coquetelMolotovImage,
      nome: 'Coquetéis Molotov',
      descricao:
        'Recipientes incendiários improvisados, utilizados para atingir criaturas a distância. Suas chamas podem continuar queimando os alvos mesmo depois do impacto inicial.',
      categoria: 'consumivel',
      quantidade: 2,
      dadosConsumivel: {
        efeito:
          'Causa 2d6 de dano de fogo no impacto e 1d4 de dano de fogo persistente no início do próximo turno às criaturas atingidas. Possui alcance médio e pequena área de efeito.',
        recuperacao: 'Nenhuma',
        duracao: 'Dano persistente no início do próximo turno',
        quantidadePorUso: 1,
      },
    };
  }

  function mercuryBullets(id: string): ClassEquipment {
    return {
      id,
      imagem: balasMercurioImage,
      nome: 'Balas de Mercúrio',
      descricao:
        'Munições especiais utilizadas pelas armas de fogo dos caçadores. Seu conteúdo permite alimentar diferentes mecanismos de disparo. A munição é compartilhada entre todas as armas de fogo compatíveis do caçador.',
      categoria: 'consumivel',
      quantidade: 10,
      dadosConsumivel: {
        efeito:
          'Munição compartilhada entre armas de fogo. Cada disparo consome a quantidade especificada pela arma utilizada.',
        recuperacao: 'Nenhuma',
        duracao: 'Até serem utilizadas',
        quantidadePorUso: 1,
      },
    };
  }

  // ==========================================
  // RAÇAS
  // ==========================================


  // ==========================================
  // RAÇAS E VARIAÇÕES RACIAIS
  // ==========================================

  function racialPassive(
    id: string,
    nome: string,
    descricao: string,
    requisitos: string,
    efeito: string,
    origem: string,
  ): HunterAbility {
    return {
      id,
      nome,
      descricao,
      tipo: 'passiva',
      custo: 'Nenhum',
      requisitos,
      efeito,
      duracao: 'Permanente',
      origem,
    };
  }

  function racialActive(
    id: string,
    nome: string,
    descricao: string,
    requisitos: string,
    efeito: string,
    duracao: string,
    origem: string,
  ): HunterAbility {
    return {
      id,
      nome,
      descricao,
      tipo: 'ativa',
      custo: '1 uso por descanso longo; sem custo de PE',
      requisitos,
      efeito,
      duracao,
      origem,
    };
  }

  function racialVariation(
    id: string,
    name: string,
    descricao: string,
    historia: string,
    passiva: HunterAbility,
    ativa: HunterAbility,
  ): RaceVariationOption {
    return {
      id,
      name,
      descricao,
      historia,
      passiva,
      ativa,
    };
  }

  export const RACES: RaceOption[] = [
    // ========================================
    // 1. HUMANO
    // ========================================
    {
      id: 'humano',
      name: 'Humano',
      descricao: 'Povo versátil e numeroso, conhecido por sua capacidade de adaptação.',
      historia: 'Os humanos construíram cidades, reinos e instituições por toda a região. Em Yharnam, sua busca por conhecimento, medicina e poder os levou a descobertas extraordinárias, mas também a perigos que ultrapassaram sua compreensão.',
  basePV: 30,
  basePE: 20,
  baseAttributes: {
    forca: 10,
    destreza: 10,
    vitalidade: 10,
    tenacidade: 10,
    instinto: 10,
    conhecimento: 10,
    vontade: 10,
  },
      attributeBonuses: {},
      humanBonus: true,
      passiva: racialPassive(
        'humano-adaptabilidade',
        'Adaptabilidade',
        'Os humanos aprendem diferentes habilidades com facilidade.',
        'Escolher uma perícia durante a criação.',
        'Recebe treinamento adicional em uma perícia escolhida pelo jogador.',
        'Humano',
      ),
      variacoes: [
        racialVariation(
          'humano-yharnamita',
          'Yharnamita',
          'Conhece os costumes e as particularidades da grande cidade.',
          'Cresceu nas ruas, bairros e distritos de Yharnam. Aprendeu a reconhecer seus costumes, suas instituições e os perigos que se escondem atrás de suas fachadas.',
          racialPassive('humano-yharnamita-ruas', 'Conhecimento das Ruas', 'Conhece os detalhes da vida urbana de Yharnam.', 'Estar em um local ou situação relacionada a Yharnam que conheça.', 'Recebe vantagem em testes de Investigação relacionados a lugares, costumes e acontecimentos conhecidos de Yharnam.', 'Yharnamita'),
          racialActive('humano-yharnamita-medica', 'Experiência Médica', 'Utiliza conhecimentos práticos para auxiliar outra pessoa.', 'Estar em condições de prestar auxílio a outra pessoa.', 'Recebe vantagem em um teste de Medicina realizado para ajudar outra pessoa.', 'Um teste', 'Yharnamita'),
        ),
        racialVariation(
          'humano-cainhurstiano',
          'Cainhurstiano',
          'Descendente de famílias ligadas à tradição aristocrática de Cainhurst.',
          'Sua família preserva costumes, histórias e tradições associadas ao antigo castelo de Cainhurst. Mesmo que não pertença à nobreza, sua criação foi influenciada por esse legado.',
          racialPassive('humano-cainhurst-educacao', 'Educação Aristocrática', 'Conhece os costumes das famílias nobres.', 'Teste relacionado à nobreza e suas tradições.', 'Recebe vantagem em testes de História relacionados a linhagens, tradições e famílias aristocráticas.', 'Cainhurstiano'),
          racialActive('humano-cainhurst-presenca', 'Presença Nobre', 'Utiliza sua educação e postura para influenciar uma conversa.', 'Interagir com alguém que reconheça ou respeite tradições aristocráticas.', 'Recebe vantagem em um teste de Persuasão nessa interação.', 'Um teste', 'Cainhurstiano'),
        ),
        racialVariation(
          'humano-forasteiro',
          'Forasteiro',
          'Veio de terras distantes e conhece costumes diferentes dos de Yharnam.',
          'Nasceu longe dos grandes centros conhecidos. Suas viagens e experiências em outras regiões moldaram sua maneira de compreender o mundo.',
          racialPassive('humano-forasteiro-sobrevivente', 'Sobrevivente de Terras Distantes', 'Conhece os desafios de sua terra natal.', 'Estar em ambiente ou situação semelhante à de sua região de origem.', 'Recebe vantagem em testes de Sobrevivência relacionados a ambientes e situações que conhece de sua terra natal.', 'Forasteiro'),
          racialActive('humano-forasteiro-improviso', 'Improviso', 'Adapta-se rapidamente a uma situação desconhecida.', 'Estar diante de uma situação nova.', 'Recebe vantagem em um teste de Sobrevivência, Investigação ou Percepção relacionado à situação.', 'Um teste', 'Forasteiro'),
        ),
      ],
    },

    // ========================================
    // 2. ANÃO
    // ========================================
    {
      id: 'anao',
      name: 'Anão',
      descricao: 'Povo resistente, tradicional e conhecido por sua habilidade com trabalhos manuais.',
      historia: 'Os anões estabeleceram antigas comunidades em montanhas e regiões subterrâneas. Sua história está ligada à mineração, metalurgia e construção de estruturas que resistiram à passagem de gerações.',
      basePV: 35,
  basePE: 15,
  baseAttributes: {
    forca: 11,
    destreza: 8,
    vitalidade: 11,
    tenacidade: 12,
    instinto: 9,
    conhecimento: 9,
    vontade: 10,
  },
      attributeBonuses: { vitalidade: 2, forca: 1 },
      passiva: racialPassive('anao-constituicao', 'Constituição Ancestral', 'Possui resistência natural às exigências físicas do ambiente.', 'Testes contra desgaste causado por condições ambientais ou esforço prolongado.', 'Recebe vantagem em testes para resistir ao desgaste provocado por frio, calor e esforço físico prolongado.', 'Anão'),
      variacoes: [
        racialVariation(
          'anao-profundezas',
          'Das Profundezas',
          'Criado em comunidades subterrâneas e antigas estruturas.',
          'Sua família viveu por gerações em cavernas, minas e ruínas subterrâneas, aprendendo a reconhecer os sinais de perigo e as particularidades desses lugares.',
          racialPassive('anao-profundezas-habitante', 'Habitante das Profundezas', 'Reconhece estruturas subterrâneas.', 'Estar em cavernas, minas, túneis ou ruínas subterrâneas.', 'Consegue reconhecer características de construções, passagens e estruturas subterrâneas conhecidas.', 'Das Profundezas'),
          racialActive('anao-profundezas-olhar', 'Olhar do Explorador', 'Examina cuidadosamente uma área subterrânea.', 'Estar em uma área subterrânea que possa observar.', 'Recebe vantagem em um teste para investigar sinais de passagem, alterações recentes ou mecanismos visíveis.', 'Um teste', 'Das Profundezas'),
        ),
        racialVariation(
          'anao-montanhas',
          'Das Montanhas',
          'Descendente de comunidades estabelecidas em regiões montanhosas.',
          'Sua linhagem cresceu em regiões de grande altitude, onde o clima severo e o terreno irregular exigiam cooperação e resistência.',
          racialPassive('anao-montanhas-resistencia', 'Resistência das Montanhas', 'Está acostumado a ambientes montanhosos.', 'Testes contra frio intenso e condições climáticas severas em regiões montanhosas.', 'Recebe vantagem nos testes correspondentes.', 'Das Montanhas'),
          racialActive('anao-montanhas-firmeza', 'Firmeza Inabalável', 'Mantém a postura diante de forças que tentam deslocá-lo.', 'Quando estiver sujeito a desequilíbrio, empurrão ou deslocamento forçado.', 'Recebe vantagem em um teste de resistência para manter sua posição.', 'Um teste', 'Das Montanhas'),
        ),
        racialVariation(
          'anao-linhagem-antiga',
          'De Linhagem Antiga',
          'Preserva técnicas e tradições transmitidas por gerações.',
          'Sua família guarda conhecimentos antigos de metalurgia, construção e fabricação de equipamentos. Essas tradições são consideradas parte essencial de sua identidade.',
          racialPassive('anao-antigo-tradicao', 'Tradição dos Ancestrais', 'Conhece técnicas tradicionais de fabricação.', 'Analisar metais, construções ou equipamentos antigos.', 'Recebe vantagem em testes relacionados à metalurgia, construção e conhecimento de equipamentos antigos.', 'De Linhagem Antiga'),
          racialActive('anao-antigo-tecnica', 'Técnica Ancestral', 'Examina um equipamento em busca de detalhes de fabricação.', 'Ter acesso visual ao equipamento.', 'Recebe vantagem em um teste para avaliar estado de conservação, defeitos visíveis ou características de fabricação.', 'Um teste', 'De Linhagem Antiga'),
        ),
      ],
    },

    // ========================================
    // 3. ELFO
    // ========================================
    {
      id: 'elfo',
      name: 'Elfo',
      descricao: 'Povo de vida longa, sentidos aguçados e tradições antigas.',
      historia: 'Os elfos são conhecidos por sua longevidade e ligação com ambientes naturais. Suas comunidades frequentemente se estabeleceram em florestas e regiões afastadas, embora algumas famílias tenham desenvolvido relações com a aristocracia de Cainhurst.',
      basePV: 25,
      basePE: 25,
      baseAttributes: {
        forca: 8,
        destreza: 12,
        vitalidade: 10,
        tenacidade: 10,
        instinto: 12,
        conhecimento: 10,
        vontade: 10,
      },
      attributeBonuses: { destreza: 2, instinto: 1 },
      passiva: racialPassive('elfo-sentidos', 'Sentidos Aguçados', 'Possui audição e percepção sensorial desenvolvidas.', 'Perceber sons sutis ou movimentos próximos.', 'Recebe vantagem em testes para perceber sons discretos e movimentos nas proximidades.', 'Elfo'),
      variacoes: [
        racialVariation(
          'elfo-floresta',
          'Da Floresta Proibida',
          'Criado em comunidades escondidas entre árvores antigas.',
          'Sua linhagem viveu nas proximidades da Floresta Proibida, onde aprendeu a reconhecer trilhas, animais e os perigos escondidos entre a vegetação.',
          racialPassive('elfo-floresta-habitante', 'Habitante da Floresta', 'Conhece os sinais da natureza.', 'Investigar rastros, animais ou ambientes naturais.', 'Recebe vantagem em testes para reconhecer rastros e características de ambientes naturais conhecidos.', 'Da Floresta Proibida'),
          racialActive('elfo-floresta-passos', 'Passos Silenciosos', 'Move-se cuidadosamente para evitar chamar atenção.', 'Estar em uma área onde possa se deslocar discretamente.', 'Recebe vantagem em um teste de Furtividade para mover-se silenciosamente.', 'Um teste', 'Da Floresta Proibida'),
        ),
        racialVariation(
          'elfo-cainhurst',
          'De Cainhurst',
          'Possui uma ligação cultural ou familiar com a aristocracia de Cainhurst.',
          'Sua família manteve relações com os nobres de Cainhurst, preservando conhecimentos sobre suas tradições, símbolos e formas de comportamento.',
          racialPassive('elfo-cainhurst-cultura', 'Cultura Aristocrática', 'Reconhece os costumes da nobreza.', 'Interações ou investigações relacionadas à aristocracia.', 'Recebe vantagem em testes para reconhecer símbolos, tradições e comportamentos aristocráticos.', 'De Cainhurst'),
          racialActive('elfo-cainhurst-etiqueta', 'Etiqueta Impecável', 'Utiliza sua educação para lidar com figuras aristocráticas.', 'Interagir em contexto relacionado à aristocracia.', 'Recebe vantagem em um teste social relacionado à etiqueta e às tradições nobres.', 'Um teste', 'De Cainhurst'),
        ),
        racialVariation(
          'elfo-crepusculo',
          'Do Crepúsculo',
          'Adaptado a regiões de pouca luminosidade e ambientes cobertos por névoa.',
          'Sua linhagem habitou florestas sombrias e vales cobertos por névoa, desenvolvendo hábitos e sentidos adaptados à luminosidade reduzida.',
          racialPassive('elfo-crepusculo-visao', 'Visão Crepuscular', 'Enxerga melhor em ambientes pouco iluminados.', 'Estar em ambiente de baixa luminosidade.', 'Consegue enxergar melhor em pouca luz, mas não enxerga na escuridão absoluta.', 'Do Crepúsculo'),
          racialActive('elfo-crepusculo-percepcao', 'Percepção do Crepúsculo', 'Concentra seus sentidos para perceber movimentos próximos.', 'Estar em ambiente de baixa luminosidade.', 'Recebe vantagem em um teste de Percepção para identificar movimentos ou presenças próximas.', 'Um teste', 'Do Crepúsculo'),
        ),
      ],
    },

    // ========================================
    // 4. HALFLING
    // ========================================
    {
      id: 'halfling',
      name: 'Halfling',
      descricao: 'Povo pequeno, ágil e conhecido por sua capacidade de encontrar caminhos.',
      historia: 'Os halflings formaram comunidades espalhadas por diferentes regiões. Muitos se tornaram viajantes, comerciantes e exploradores, enquanto outros preferiram viver discretamente em pequenos assentamentos.',
  basePV: 35,
  basePE: 15,
  baseAttributes: {
    forca: 12,
    destreza: 9,
    vitalidade: 11,
    tenacidade: 10,
    instinto: 9,
    conhecimento: 9,
    vontade: 10,
  },
      attributeBonuses: { destreza: 2, instinto: 1 },
      passiva: racialPassive('halfling-sorte', 'Sorte Inesperada', 'Sua sorte ocasionalmente transforma um resultado ruim.', 'Obter um resultado natural 1 em um teste.', 'Uma vez por descanso longo, pode repetir um teste em que tenha obtido resultado natural 1. Deve utilizar o novo resultado.', 'Halfling'),
      variacoes: [
        racialVariation(
          'halfling-errante',
          'Errante',
          'Descendente de famílias que passaram gerações viajando.',
          'Sua família percorreu estradas e regiões distantes, desenvolvendo conhecimentos sobre rotas, caminhos alternativos e costumes de diferentes comunidades.',
          racialPassive('halfling-errante-caminhos', 'Conhecedor de Caminhos', 'Reconhece trajetos que já percorreu ou estudou.', 'Estar em uma região cujo caminho conheça.', 'Consegue reconhecer rotas e trilhas que já percorreu ou estudou.', 'Errante'),
          racialActive('halfling-errante-rota', 'Rota Alternativa', 'Procura um caminho diferente para contornar um obstáculo.', 'Estar em uma região conhecida.', 'Pode procurar uma rota alternativa para evitar um obstáculo ou perigo. O mestre determina se existe uma rota viável.', 'Até 3 rodadas de exploração', 'Errante'),
        ),
        racialVariation(
          'halfling-yharnam',
          'De Yharnam',
          'Cresceu entre os mercados e distritos da cidade.',
          'Sua família viveu por gerações em Yharnam, desenvolvendo relações com comerciantes, trabalhadores e moradores de diferentes bairros.',
          racialPassive('halfling-yharnam-urbano', 'Conhecimento Urbano', 'Conhece os costumes dos bairros onde viveu.', 'Estar em distritos conhecidos de Yharnam.', 'Reconhece estabelecimentos, costumes e características dos distritos que conhece.', 'De Yharnam'),
          racialActive('halfling-yharnam-contatos', 'Contatos Locais', 'Procura alguém que possa fornecer informações.', 'Estar em uma comunidade familiar.', 'Pode procurar um contato local para obter informações ou indicações. A existência e a disposição do contato dependem do mestre.', 'Até 3 rodadas de interação', 'De Yharnam'),
        ),
        racialVariation(
          'halfling-sombras',
          'Das Sombras',
          'Aprendeu a sobreviver em regiões esquecidas e passagens discretas.',
          'Sua comunidade ocupou lugares escondidos, passagens esquecidas e distritos pouco frequentados. A discrição tornou-se essencial para sua sobrevivência.',
          racialPassive('halfling-sombras-discreto', 'Pequeno e Discreto', 'Aproveita espaços e coberturas adequados para se esconder.', 'Existir cobertura ou passagem compatível com seu tamanho.', 'Pode utilizar coberturas e espaços estreitos adequados para se esconder ou passar.', 'Das Sombras'),
          racialActive('halfling-sombras-desaparecer', 'Desaparecer na Multidão', 'Utiliza a movimentação de outras pessoas para evitar ser reconhecido.', 'Estar em uma multidão.', 'Recebe vantagem em um teste de Furtividade para evitar reconhecimento ou perseguição.', 'Um teste', 'Das Sombras'),
        ),
      ],
    },

    // ========================================
    // 5. DRACONATO
    // ========================================
    {
      id: 'draconato',
      name: 'Draconato',
      descricao: 'Povo cuja ancestralidade guarda características de antigas criaturas dracônicas.',
      historia: 'Os draconatos descendem de linhagens que, segundo suas tradições, possuem ligação com dragões antigos. Algumas famílias preservaram características elementais, enquanto outras sofreram alterações ou mantiveram sua herança adormecida.',
      basePV: 35,
  basePE: 15,
  baseAttributes: {
    forca: 12,
    destreza: 9,
    vitalidade: 11,
    tenacidade: 10,
    instinto: 9,
    conhecimento: 9,
    vontade: 10,
  },
      attributeBonuses: { forca: 2, vitalidade: 1 },
      passiva: racialPassive('draconato-heranca', 'Herança Dracônica', 'Sua linhagem possui uma afinidade elemental.', 'Escolher fogo, frio ou raio durante a criação.', 'Escolhe uma afinidade elemental: fogo, frio ou raio. Essa escolha identifica sua herança, mas não concede resistência por si só.', 'Draconato'),
      variacoes: [
        racialVariation(
          'draconato-antigo',
          'Sangue Dracônico Antigo',
          'Sua linhagem preserva características próximas às dos dragões ancestrais.',
          'Seus antepassados mantiveram características dracônicas mais evidentes, como escamas resistentes e sinais da antiga afinidade elemental.',
          racialPassive('draconato-antigo-escamas', 'Escamas Ancestrais', 'Suas escamas oferecem proteção contra uma força elemental.', 'A afinidade elemental escolhida na criação.', 'Recebe vantagem em testes de resistência contra sua afinidade elemental escolhida.', 'Sangue Dracônico Antigo'),
          racialActive('draconato-antigo-sopro', 'Sopro Ancestral', 'Libera uma manifestação da energia elemental de sua linhagem.', 'Possuir uma afinidade elemental definida.', 'Manifesta sua afinidade elemental para produzir um efeito de fogo, frio ou raio. Alcance, alvos e consequências são definidos pelo mestre conforme a situação.', 'Até 3 rodadas', 'Sangue Dracônico Antigo'),
        ),
        racialVariation(
          'draconato-corrompido',
          'Sangue Dracônico Corrompido',
          'Sua herança foi alterada por influências sobrenaturais ou experimentos.',
          'Em algum momento de sua história, sua linhagem foi exposta a forças desconhecidas. O resultado foi uma transformação que modificou suas características dracônicas.',
          racialPassive('draconato-corrompido-corpo', 'Corpo Alterado', 'Seu organismo desenvolveu adaptação a uma condição específica.', 'Definir uma condição ambiental ou sobrenatural ligada à corrupção.', 'Recebe vantagem em testes contra uma condição ambiental ou sobrenatural relacionada à sua alteração.', 'Sangue Dracônico Corrompido'),
          racialActive('draconato-corrompido-manifestacao', 'Manifestação Corrompida', 'Manifesta temporariamente uma característica dracônica alterada.', 'Estar diante de uma situação em que sua característica possa ajudar.', 'Manifesta uma característica corporal dracônica para obter vantagem em um teste físico ou sobrenatural apropriado.', 'Até 3 rodadas', 'Sangue Dracônico Corrompido'),
        ),
        racialVariation(
          'draconato-adormecido',
          'Sangue Dracônico Adormecido',
          'Carrega uma herança dracônica discreta, ainda pouco manifestada.',
          'Sua linhagem preservou a ancestralidade dracônica, mas suas características permaneceram sutis durante muitas gerações. Em momentos extraordinários, essa herança pode se manifestar.',
          racialPassive('draconato-adormecido-instinto', 'Instinto Ancestral', 'Reconhece sinais relacionados à sua herança.', 'Observar sinais de criaturas ou linhagens dracônicas.', 'Consegue reconhecer sinais de criaturas, símbolos e linhagens relacionados aos dragões.', 'Sangue Dracônico Adormecido'),
          racialActive('draconato-adormecido-despertar', 'Despertar da Linhagem', 'Desperta temporariamente sua herança ancestral.', 'Realizar um teste de Força, Vitalidade ou Instinto.', 'Recebe vantagem em um teste que utilize Força, Vitalidade ou Instinto.', 'Um teste', 'Sangue Dracônico Adormecido'),
        ),
      ],
    },

    // ========================================
    // 6. GNOMO
    // ========================================
    {
      id: 'gnomo',
      name: 'Gnomo',
      descricao: 'Povo curioso, inventivo e interessado em conhecimento.',
      historia: 'Os gnomos desenvolveram comunidades conhecidas por sua curiosidade intelectual e habilidade com mecanismos, alquimia e investigação. Muitos se dedicaram a estudar fenômenos que outras pessoas preferiam evitar.',
      basePV: 25,
  basePE: 30,
  baseAttributes: {
    forca: 8,
    destreza: 9,
    vitalidade: 9,
    tenacidade: 10,
    instinto: 11,
    conhecimento: 12,
    vontade: 11,
  },
      attributeBonuses: { conhecimento: 2, instinto: 1 },
      passiva: racialPassive('gnomo-mente', 'Mente Investigativa', 'Possui facilidade para analisar acontecimentos incomuns.', 'Investigar fenômenos desconhecidos ou pistas incomuns.', 'Recebe vantagem em testes de Investigação relacionados a fenômenos desconhecidos, pistas incomuns e acontecimentos inexplicáveis.', 'Gnomo'),
      variacoes: [
        racialVariation(
          'gnomo-erudito',
          'Erudito',
          'Dedica sua vida ao estudo de livros, arquivos e conhecimentos antigos.',
          'Sua comunidade preservou bibliotecas, documentos e registros de diferentes épocas. Desde cedo, aprendeu a procurar respostas por meio do estudo.',
          racialPassive('gnomo-erudito-memoria', 'Memória Acadêmica', 'Recorda conhecimentos que estudou.', 'Recordar informações históricas, científicas ou acadêmicas estudadas.', 'Recebe vantagem em testes para recordar informações estudadas sobre História, ciência e conhecimentos acadêmicos.', 'Erudito'),
          racialActive('gnomo-erudito-analise', 'Análise Meticulosa', 'Examina cuidadosamente um objeto ou documento.', 'Ter acesso ao objeto, documento ou fenômeno.', 'Recebe vantagem em um teste de Investigação para analisar o material e obter informações adicionais.', 'Um teste', 'Erudito'),
        ),
        racialVariation(
          'gnomo-profundezas',
          'Das Profundezas',
          'Descendente de comunidades especializadas em estruturas subterrâneas.',
          'Sua linhagem desenvolveu conhecimentos sobre mecanismos, construções e passagens subterrâneas, muitas vezes trabalhando em antigas instalações.',
          racialPassive('gnomo-profundezas-conhecimento', 'Conhecimento Subterrâneo', 'Reconhece estruturas e mecanismos subterrâneos.', 'Investigar construções ou mecanismos subterrâneos.', 'Recebe vantagem em testes para reconhecer estruturas, mecanismos e perigos subterrâneos conhecidos.', 'Das Profundezas'),
          racialActive('gnomo-profundezas-mecanismos', 'Leitura de Mecanismos', 'Analisa o funcionamento de um mecanismo.', 'Ter acesso visual ao mecanismo.', 'Recebe vantagem em um teste de Investigação para compreender seu funcionamento e suas interações visíveis.', 'Um teste', 'Das Profundezas'),
        ),
        racialVariation(
          'gnomo-alquimista',
          'Alquimista',
          'Possui tradição familiar ligada ao estudo de substâncias e misturas.',
          'Sua comunidade dedicou gerações ao estudo de ervas, minerais e substâncias. Muitos de seus integrantes tornaram-se conhecidos por suas experiências alquímicas.',
          racialPassive('gnomo-alquimista-afinidade', 'Afinidade Alquímica', 'Reconhece propriedades de substâncias e ingredientes.', 'Examinar substâncias, ervas ou minerais.', 'Recebe vantagem em testes para reconhecer ingredientes, substâncias e suas propriedades conhecidas.', 'Alquimista'),
          racialActive('gnomo-alquimista-preparacao', 'Preparação Alquímica', 'Combina ingredientes disponíveis para produzir uma mistura simples.', 'Possuir ingredientes e materiais adequados.', 'Pode preparar uma mistura simples com ingredientes disponíveis. Receita, efeito e utilidade precisam ser aprovados pelo mestre.', 'Até 3 rodadas de preparação', 'Alquimista'),
        ),
      ],
    },

    // ========================================
    // 7. MEIO-ELFO
    // ========================================
    {
      id: 'meio-elfo',
      name: 'Meio-elfo',
      descricao: 'Descendente de famílias humanas e élficas.',
      historia: 'Os meio-elfos surgiram de relações entre comunidades humanas e élficas. Muitos aprenderam a transitar entre culturas diferentes, embora alguns tenham enfrentado dificuldades para encontrar aceitação em ambos os povos.',
      basePV: 30,
    basePE: 25,
    baseAttributes: {
    forca: 9,
    destreza: 11,
    vitalidade: 9,
    tenacidade: 9,
    instinto: 11,
    conhecimento: 11,
    vontade: 10,
  },
      attributeBonuses: { instinto: 1, destreza: 1, conhecimento: 1 },
      passiva: racialPassive('meio-elfo-heranca', 'Herança Dupla', 'Sua origem permite desenvolver habilidades sociais e perceptivas.', 'Escolher uma perícia social ou de percepção durante a criação.', 'Recebe treinamento adicional em uma perícia social ou de percepção escolhida pelo jogador.', 'Meio-elfo'),
      variacoes: [
        racialVariation(
          'meio-elfo-cainhurst',
          'Cainhurstiano',
          'Descendente de uma família com raízes élficas e ligações com Cainhurst.',
          'Sua família manteve relações com a aristocracia de Cainhurst, preservando tradições humanas e élficas em sua educação.',
          racialPassive('meio-elfo-cainhurst-sangue', 'Sangue Aristocrático', 'Reconhece tradições e símbolos nobres.', 'Investigações relacionadas à aristocracia.', 'Recebe vantagem em testes para reconhecer tradições, símbolos e costumes aristocráticos.', 'Cainhurstiano'),
          racialActive('meio-elfo-cainhurst-influencia', 'Influência da Linhagem', 'Utiliza sua origem para estabelecer uma relação favorável.', 'Interagir com alguém que respeite tradições aristocráticas.', 'Recebe vantagem em um teste social nessa interação.', 'Um teste', 'Cainhurstiano'),
        ),
        racialVariation(
          'meio-elfo-errante',
          'Errante',
          'Cresceu viajando entre diferentes povos e comunidades.',
          'Sua família percorreu diversas regiões, fazendo com que aprendesse a observar costumes, reconhecer sinais e adaptar-se a diferentes ambientes.',
          racialPassive('meio-elfo-errante-caminhos', 'Caminhos Compartilhados', 'Reconhece sinais de comunidades que já visitou.', 'Estar em uma comunidade ou região conhecida.', 'Consegue reconhecer sinais e costumes de comunidades que já visitou.', 'Errante'),
          racialActive('meio-elfo-errante-adaptacao', 'Adaptação Rápida', 'Reavalia uma situação de exploração.', 'Falhar em um teste de Sobrevivência ou Percepção durante exploração.', 'Pode repetir o teste e deve utilizar o novo resultado.', 'Um teste', 'Errante'),
        ),
        racialVariation(
          'meio-elfo-deserdado',
          'Deserdado',
          'Foi afastado de sua comunidade e construiu sua própria identidade.',
          'Rejeitado ou afastado por parte de sua família ou comunidade, precisou encontrar seu próprio caminho e compreender as relações sociais por conta própria.',
          racialPassive('meio-elfo-deserdado-margens', 'Vida nas Margens', 'Percebe sinais de exclusão e tensão social.', 'Observar uma interação social.', 'Recebe vantagem em testes para identificar hostilidade, exclusão e tensão em situações sociais.', 'Deserdado'),
          racialActive('meio-elfo-deserdado-pertence', 'Não Pertence a Ninguém', 'Mantém sua autonomia diante de pressão social.', 'Estar diante de uma situação social desfavorável ou pressão de um grupo hostil.', 'Recebe vantagem em um teste para escapar da situação ou resistir à pressão social.', 'Um teste', 'Deserdado'),
        ),
      ],
    },

    // ========================================
    // 8. MEIO-ORC
    // ========================================
    {
      id: 'meio-orc',
      name: 'Meio-orc',
      descricao: 'Descendente de humanos e orcs, conhecido por sua resistência.',
      historia: 'Os meio-orcs carregam heranças culturais e físicas de dois povos. Em diferentes regiões, enfrentaram preconceito e desconfiança, mas construíram comunidades próprias e desenvolveram grande determinação.',
      basePV: 35,
  basePE: 15,
  baseAttributes: {
    forca: 12,
    destreza: 9,
    vitalidade: 11,
    tenacidade: 11,
    instinto: 8,
    conhecimento: 9,
    vontade: 10,
  },
      attributeBonuses: { forca: 2, vitalidade: 1 },
      passiva: racialPassive('meio-orc-resistencia', 'Resistência Ancestral', 'Seu corpo está acostumado a exigências físicas prolongadas.', 'Testes contra desgaste físico prolongado.', 'Recebe vantagem em testes para resistir ao desgaste causado por esforço físico prolongado e condições físicas adversas.', 'Meio-orc'),
      variacoes: [
        racialVariation(
          'meio-orc-feral',
          'Feral',
          'Sua criação foi marcada pelo contato com ambientes selvagens.',
          'Sua família viveu afastada dos grandes centros, desenvolvendo conhecimentos sobre caça, rastros e comportamento de criaturas.',
          racialPassive('meio-orc-feral-instinto', 'Instinto Predatório', 'Reconhece sinais deixados por criaturas.', 'Investigar rastros e sinais de criaturas.', 'Recebe vantagem em testes para reconhecer rastros, movimentos e sinais de criaturas.', 'Feral'),
          racialActive('meio-orc-feral-reflexo', 'Reflexo Selvagem', 'Reage rapidamente diante de uma ameaça inesperada.', 'Perceber uma ameaça repentina.', 'Recebe vantagem em um teste de Percepção ou reação contra um perigo inesperado.', 'Um teste', 'Feral'),
        ),
        racialVariation(
          'meio-orc-terras-selvagens',
          'Das Terras Selvagens',
          'Descendente de comunidades acostumadas a ambientes naturais difíceis.',
          'Sua linhagem sobreviveu em regiões de clima severo e terrenos difíceis, aprendendo a encontrar abrigo e reconhecer perigos ambientais.',
          racialPassive('meio-orc-terras-sobrevivente', 'Sobrevivente das Terras', 'Conhece os desafios de ambientes naturais hostis.', 'Explorar ou atravessar ambientes naturais.', 'Recebe vantagem em testes para reconhecer perigos ambientais, encontrar abrigo e atravessar terrenos naturais difíceis.', 'Das Terras Selvagens'),
          racialActive('meio-orc-terras-determinacao', 'Determinação Selvagem', 'Reúne suas forças para resistir a uma condição debilitante.', 'Realizar um teste contra uma condição física debilitante.', 'Recebe vantagem no teste de resistência correspondente.', 'Um teste', 'Das Terras Selvagens'),
        ),
        racialVariation(
          'meio-orc-yharnam',
          'De Yharnam',
          'Cresceu entre trabalhadores e moradores dos distritos urbanos.',
          'Sua família viveu nos bairros de Yharnam, onde aprendeu a reconhecer os perigos das ruas e a lidar com a desconfiança de parte da população.',
          racialPassive('meio-orc-yharnam-casca', 'Casca Urbana', 'Reconhece comportamentos suspeitos e perigos das ruas.', 'Estar em ambientes urbanos conhecidos.', 'Recebe vantagem em testes para reconhecer perigos urbanos e comportamentos suspeitos.', 'De Yharnam'),
          racialActive('meio-orc-yharnam-presenca', 'Presença Intimidadora', 'Utiliza sua postura para intimidar alguém.', 'Interagir com alguém que possa ser intimidado.', 'Recebe vantagem em um teste de Intimidação.', 'Um teste', 'De Yharnam'),
        ),
      ],
    },

    // ========================================
    // 9. TIEFLING
    // ========================================
    {
      id: 'tiefling',
      name: 'Tiefling',
      descricao: 'Povo marcado por influências sobrenaturais em sua ancestralidade.',
      historia: 'As origens dos tieflings são cercadas de mistério. Algumas linhagens atribuem suas características a antigos pactos, enquanto outras acreditam que foram alteradas por forças sobrenaturais cuja verdadeira natureza permanece desconhecida.',
      basePV: 30,
  basePE: 35,
  baseAttributes: {
    forca: 8,
    destreza: 9,
    vitalidade: 9,
    tenacidade: 10,
    instinto: 12,
    conhecimento: 12,
    vontade: 10,
  },
      attributeBonuses: { conhecimento: 2, instinto: 1 },
      passiva: racialPassive('tiefling-heranca', 'Herança Sobrenatural', 'Percebe sinais gerais de alterações e influências sobrenaturais.', 'Observar manifestações ou alterações sobrenaturais.', 'Consegue reconhecer sinais de influências sobrenaturais e alterações inexplicáveis, embora não identifique automaticamente sua origem.', 'Tiefling'),
      variacoes: [
        racialVariation(
          'tiefling-abismo',
          'Marcado pelo Abismo',
          'Sua linhagem carrega sinais de influências cósmicas desconhecidas.',
          'Sua família preserva relatos de encontros com manifestações cósmicas e fenômenos que desafiam a compreensão comum.',
          racialPassive('tiefling-abismo-percepcao', 'Percepção do Abismo', 'Reconhece manifestações de origem cósmica.', 'Observar fenômenos cósmicos ou suas manifestações.', 'Recebe vantagem em testes para reconhecer manifestações e alterações cósmicas.', 'Marcado pelo Abismo'),
          racialActive('tiefling-abismo-eco', 'Eco Cósmico', 'Percebe a presença de uma influência sobrenatural próxima.', 'Estar em local onde exista uma presença ou influência sobrenatural próxima.', 'Pode identificar a existência e a direção aproximada de uma presença sobrenatural próxima. Não revela automaticamente sua identidade ou intenção.', 'Um teste', 'Marcado pelo Abismo'),
        ),
        racialVariation(
          'tiefling-sangue',
          'Marcado pelo Sangue',
          'Sua herança foi alterada por influências sobrenaturais ligadas ao sangue.',
          'Sua linhagem sofreu transformações associadas a rituais, experiências ou contato com sangue de origem desconhecida.',
          racialPassive('tiefling-sangue-alterado', 'Sangue Alterado', 'Seu organismo reage de maneira diferente a alterações sobrenaturais.', 'Testes contra alterações fisiológicas causadas por influência sobrenatural.', 'Recebe vantagem nos testes correspondentes.', 'Marcado pelo Sangue'),
          racialActive('tiefling-sangue-impulso', 'Impulso Hemático', 'Utiliza sua herança para superar um esforço físico.', 'Realizar um teste de esforço físico.', 'Recebe vantagem em um teste de esforço físico.', 'Um teste', 'Marcado pelo Sangue'),
        ),
        racialVariation(
          'tiefling-veu',
          'Marcado pelo Véu',
          'Sua linhagem possui sensibilidade a ilusões e distorções da percepção.',
          'Sua família desenvolveu características associadas a fenômenos que alteram a maneira como o mundo é percebido.',
          racialPassive('tiefling-veu-sensibilidade', 'Sensibilidade ao Véu', 'Percebe sinais de distorções perceptivas.', 'Observar fenômenos ilusórios ou distorções.', 'Recebe vantagem em testes para reconhecer ilusões e anomalias perceptivas.', 'Marcado pelo Véu'),
          racialActive('tiefling-veu-romper', 'Romper a Percepção', 'Concentra-se para distinguir uma ilusão da realidade.', 'Estar diante de uma possível ilusão ou distorção.', 'Recebe vantagem em um teste para distinguir uma ilusão ou distorção do que é real.', 'Um teste', 'Marcado pelo Véu'),
        ),
      ],
    },

    // ========================================
    // 10. PTHUMERIANO
    // ========================================
    {
      id: 'pthumeriano',
      name: 'Pthumeriano',
      descricao: 'Descendente de uma antiga civilização subterrânea.',
      historia: 'Os pthumerianos descendem dos povos que habitaram os antigos labirintos subterrâneos. Sua civilização deixou para trás estruturas, símbolos e conhecimentos que ainda despertam interesse e temor entre os estudiosos.',
      basePV: 30,
      basePE: 35,
      baseAttributes: {
      forca: 8,
      destreza: 9,
      vitalidade: 9,
      tenacidade: 10,
      instinto: 12,
      conhecimento: 12,
      vontade: 10,
    },
      attributeBonuses: { conhecimento: 2, instinto: 1 },
      passiva: racialPassive('pthumeriano-labirintos', 'Herança dos Labirintos', 'Reconhece elementos da antiga civilização pthumeriana.', 'Observar arquitetura, inscrições ou símbolos pthumerianos.', 'Consegue reconhecer características da arquitetura, inscrições e símbolos pthumerianos.', 'Pthumeriano'),
      variacoes: [
        racialVariation(
          'pthumeriano-ancestral',
          'Ancestral',
          'Preserva tradições e conhecimentos transmitidos desde a antiga civilização.',
          'Sua família manteve práticas, histórias e conhecimentos antigos, preservando parte da cultura pthumeriana através de gerações.',
          racialPassive('pthumeriano-ancestral-memoria', 'Memória Ancestral', 'Recorda conhecimentos tradicionais de sua linhagem.', 'Recordar rituais, símbolos e tradições pthumerianas.', 'Recebe vantagem em testes para recordar rituais, símbolos e tradições pthumerianas.', 'Ancestral'),
          racialActive('pthumeriano-ancestral-sabedoria', 'Sabedoria Esquecida', 'Analisa um vestígio da antiga civilização.', 'Ter acesso a uma inscrição, símbolo ou objeto antigo.', 'Recebe vantagem em um teste para analisar o vestígio e obter informações adicionais.', 'Um teste', 'Ancestral'),
        ),
        racialVariation(
          'pthumeriano-guardiao',
          'Guardião',
          'Descende daqueles que protegiam estruturas e passagens subterrâneas.',
          'Seus antepassados foram responsáveis por vigiar e proteger antigas estruturas subterrâneas, transmitindo conhecimentos sobre vigilância e defesa.',
          racialPassive('pthumeriano-guardiao-sentinela', 'Sentinela Subterrânea', 'Percebe alterações em estruturas subterrâneas observadas.', 'Estar observando uma estrutura subterrânea.', 'Recebe vantagem em testes para perceber alterações e movimentos em estruturas subterrâneas que esteja observando.', 'Guardião'),
          racialActive('pthumeriano-guardiao-postura', 'Postura do Guardião', 'Mantém sua posição diante de uma força física.', 'Realizar um teste de resistência contra impacto ou deslocamento forçado.', 'Recebe vantagem no teste de resistência correspondente.', 'Um teste', 'Guardião'),
        ),
        racialVariation(
          'pthumeriano-descendente',
          'Descendente',
          'Sua linhagem sobreviveu entre outros povos, preservando parte de sua memória ancestral.',
          'Ao longo das gerações, sua família passou a viver entre diferentes povos, incorporando costumes locais sem abandonar completamente suas origens.',
          racialPassive('pthumeriano-descendente-sangue', 'Sangue Persistente', 'Reconhece vestígios de sua ancestralidade em outras culturas.', 'Investigar comunidades ou vestígios culturais.', 'Consegue reconhecer sinais pthumerianos em culturas e comunidades que preservaram elementos de sua origem.', 'Descendente'),
          racialActive('pthumeriano-descendente-instinto', 'Instinto Pthumeriano', 'Utiliza sua percepção para avaliar uma ameaça desconhecida.', 'Investigar uma possível ameaça desconhecida.', 'Recebe vantagem em um teste de Percepção ou Investigação relacionado à ameaça.', 'Um teste', 'Descendente'),
        ),
      ],
    },

    // ========================================
    // 11. KIN
    // ========================================
    {
      id: 'kin',
      name: 'Kin',
      descricao: 'Seres cuja existência foi alterada ou conectada a forças cósmicas.',
      historia: 'A origem dos Kin permanece incerta. Alguns parecem ter sido transformados por fenômenos cósmicos, enquanto outros podem representar formas de vida que nunca pertenceram completamente ao mundo conhecido.',
      basePV: 25,
      basePE: 40,
      baseAttributes: {
      forca: 8,
      destreza: 10,
      vitalidade: 8,
      tenacidade: 9,
      instinto: 12,
      conhecimento: 12,
      vontade: 11,
  },
      attributeBonuses: { conhecimento: 2, instinto: 1 },
      passiva: racialPassive('kin-natureza', 'Natureza Celestial', 'Percebe alterações de origem cósmica.', 'Estar próximo de uma alteração ou manifestação cósmica.', 'Percebe que existe algo incomum de origem sobrenatural ou cósmica, sem identificar automaticamente sua natureza.', 'Kin'),
      variacoes: [
        racialVariation(
          'kin-celestial',
          'Celestial',
          'Possui características fortemente relacionadas a manifestações cósmicas.',
          'Sua existência demonstra sinais evidentes de contato com forças cósmicas. Sua comunidade interpreta essas características de diferentes maneiras.',
          racialPassive('kin-celestial-percepcao', 'Percepção Celestial', 'Reconhece manifestações cósmicas.', 'Observar fenômenos de origem cósmica.', 'Recebe vantagem em testes para identificar manifestações cósmicas.', 'Celestial'),
          racialActive('kin-celestial-ressonancia', 'Ressonância Celestial', 'Sintoniza seus sentidos com uma presença cósmica próxima.', 'Estar em uma área com possível presença cósmica.', 'Pode determinar a natureza geral e a direção aproximada de uma presença cósmica próxima.', 'Um teste', 'Celestial'),
        ),
        racialVariation(
          'kin-evoluido',
          'Evoluído',
          'Seu corpo sofreu adaptações físicas incomuns.',
          'Sua linhagem passou por transformações que alteraram sua anatomia, seja por influência externa, seja por um processo natural desconhecido.',
          racialPassive('kin-evoluido-anatomia', 'Anatomia Adaptada', 'Seu corpo desenvolveu adaptação a uma condição específica.', 'Definir uma condição ambiental ou sobrenatural relacionada à sua anatomia.', 'Recebe vantagem em testes contra uma condição ambiental ou sobrenatural relacionada à sua alteração corporal.', 'Evoluído'),
          racialActive('kin-evoluido-manifestacao', 'Manifestação Anatômica', 'Utiliza uma característica corporal incomum.', 'Estar diante de um obstáculo físico adequado à característica.', 'Utiliza uma característica anatômica para superar um obstáculo físico, realizando o teste apropriado.', 'Até 3 rodadas', 'Evoluído'),
        ),
        racialVariation(
          'kin-adormecido',
          'Adormecido',
          'Carrega uma herança cósmica discreta, ainda pouco manifestada.',
          'Sua linhagem preservou uma ligação com forças cósmicas, mas seus sinais permaneceram discretos por gerações.',
          racialPassive('kin-adormecido-heranca', 'Herança Latente', 'Percebe alterações sobrenaturais sutis.', 'Estar próximo de mudanças ou fenômenos sobrenaturais.', 'Recebe vantagem em testes para perceber alterações sobrenaturais sutis.', 'Adormecido'),
          racialActive('kin-adormecido-despertar', 'Despertar Cósmico', 'Concentra sua percepção para interpretar um fenômeno sobrenatural.', 'Investigar um fenômeno sobrenatural.', 'Recebe vantagem em um teste para perceber ou interpretar o fenômeno.', 'Um teste', 'Adormecido'),
        ),
      ],
    },

    // ========================================
    // 12. FERAL
    // ========================================
    {
      id: 'feral',
      name: 'Feral',
      descricao: 'Povo humanoide com características físicas e instintos de origem animal.',
      historia: 'Os ferais descendem de linhagens humanoides que desenvolveram características associadas a diferentes animais. Suas comunidades apresentam costumes variados, muitas vezes influenciados pelo ambiente e pelos sentidos de seus ancestrais.',
      basePV: 30,
      basePE: 15,
      baseAttributes: {
      forca: 10,
      destreza: 12,
      vitalidade: 10,
      tenacidade: 10,
      instinto: 11,
      conhecimento: 8,
      vontade: 9,
  },
      attributeBonuses: { destreza: 2, vitalidade: 1 },
      passiva: racialPassive('feral-instintos', 'Instintos Bestiais', 'Seus sentidos percebem sinais imediatos de perigo.', 'Perceber movimentos repentinos, sons próximos ou odores suspeitos.', 'Recebe vantagem em testes de Percepção relacionados a sinais imediatos de perigo, movimentos repentinos, sons próximos e odores suspeitos.', 'Feral'),
      variacoes: [
        racialVariation(
          'feral-lupino',
          'Lupino',
          'Possui características ancestrais relacionadas a lobos e outros canídeos.',
          'Sua linhagem desenvolveu hábitos de cooperação, rastreamento e observação, inspirados pelos animais que representam sua ancestralidade.',
          racialPassive('feral-lupino-faro', 'Faro Predatório', 'Utiliza o olfato para identificar rastros.', 'Existir um odor que possa ser identificado nas condições do ambiente.', 'Recebe vantagem em testes para rastrear criaturas por meio de odores, quando as condições permitirem.', 'Lupino'),
          racialActive('feral-lupino-cacada', 'Instinto de Caçada', 'Concentra seus sentidos para localizar um rastro.', 'Existir um rastro ou sinal que possa ser seguido.', 'Recebe vantagem em um teste para localizar ou seguir o rastro de uma criatura.', 'Um teste', 'Lupino'),
        ),
        racialVariation(
          'feral-felino',
          'Felino',
          'Possui características ancestrais relacionadas a felinos.',
          'Sua linhagem é conhecida por movimentos cuidadosos, equilíbrio e observação. Suas comunidades desenvolveram tradições próprias ao longo das gerações.',
          racialPassive('feral-felino-reflexos', 'Reflexos Felinos', 'Possui equilíbrio e coordenação desenvolvidos.', 'Testes de equilíbrio ou deslocamento em superfícies estreitas.', 'Recebe vantagem em testes de equilíbrio e movimentação em superfícies estreitas.', 'Felino'),
          racialActive('feral-felino-movimento', 'Movimento Predatório', 'Executa um movimento preciso para superar um obstáculo.', 'Realizar uma movimentação que exija precisão física.', 'Recebe vantagem em um teste de Destreza para realizar um movimento preciso ou superar um obstáculo.', 'Um teste', 'Felino'),
        ),
        racialVariation(
          'feral-corvideo',
          'Corvídeo',
          'Possui características ancestrais relacionadas a corvos e outras aves.',
          'Sua linhagem desenvolveu uma cultura de observação e comunicação, valorizando a memória e a capacidade de perceber detalhes à distância.',
          racialPassive('feral-corvideo-olhos', 'Olhos do Corvo', 'Possui percepção visual desenvolvida.', 'Observar objetos distantes ou detalhes visuais.', 'Recebe vantagem em testes de Percepção visual para observar objetos distantes ou detalhes discretos.', 'Corvídeo'),
          racialActive('feral-corvideo-olhar', 'Olhar do Predador', 'Observa cuidadosamente uma área ao redor.', 'Ter uma área visível para observar.', 'Recebe vantagem em um teste para identificar ameaças visíveis, esconderijos e rotas disponíveis.', 'Um teste', 'Corvídeo'),
        ),
      ],
    },

    // ========================================
    // 13. ALBINAÚRICO
    // ========================================
    {
      id: 'albinaurico',
      name: 'Albinaúrico',
      descricao: 'Seres criados ou alterados por processos artificiais.',
      historia: 'Os albinaúricos são resultado de experiências e processos de criação desconhecidos. Alguns foram abandonados por seus criadores, enquanto outros formaram comunidades próprias e passaram a construir uma identidade independente.',
      basePV: 30,
  basePE: 25,
  baseAttributes: {
    forca: 8,
    destreza: 9,
    vitalidade: 11,
    tenacidade: 10,
    instinto: 10,
    conhecimento: 12,
    vontade: 10,
  },
      attributeBonuses: { vitalidade: 2, conhecimento: 1 },
      passiva: racialPassive('albinaurico-organismo', 'Organismo Adaptado', 'Seu organismo apresenta resistência a agentes biológicos.', 'Testes contra doenças, toxinas e infecções de origem biológica.', 'Recebe vantagem nos testes correspondentes. Essa característica não concede imunidade.', 'Albinaúrico'),
      variacoes: [
        racialVariation(
          'albinaurico-experimental',
          'Experimental',
          'Foi criado durante fases iniciais de experiências artificiais.',
          'Sua criação ocorreu em instalações experimentais, onde os métodos utilizados ainda eram instáveis. Muitos de seus semelhantes foram abandonados após alterações inesperadas.',
          racialPassive('albinaurico-experimental-corpo', 'Corpo Modificado', 'Seu organismo reage de maneira particular a alterações externas.', 'Testes contra substâncias ou alterações introduzidas externamente.', 'Recebe vantagem em testes contra substâncias e alterações introduzidas externamente.', 'Experimental'),
          racialActive('albinaurico-experimental-adaptacao', 'Adaptação Fisiológica', 'Utiliza sua constituição para resistir a uma alteração física.', 'Realizar um teste contra uma condição física causada por alteração externa.', 'Recebe vantagem no teste de resistência correspondente.', 'Um teste', 'Experimental'),
        ),
        racialVariation(
          'albinaurico-refinado',
          'Refinado',
          'Foi criado por meio de processos artificiais mais controlados.',
          'Sua linhagem surgiu de métodos mais avançados de criação. Seus integrantes desenvolveram maior controle sobre suas funções corporais e passaram a buscar reconhecimento entre outros povos.',
          racialPassive('albinaurico-refinado-equilibrio', 'Equilíbrio Orgânico', 'Consegue controlar conscientemente suas funções corporais.', 'Testes relacionados ao controle de reações fisiológicas próprias.', 'Recebe vantagem em testes para controlar reações fisiológicas próprias.', 'Refinado'),
          racialActive('albinaurico-refinado-controle', 'Controle Metabólico', 'Controla temporariamente uma reação fisiológica.', 'Realizar um teste relacionado ao controle de uma reação corporal.', 'Recebe vantagem em um teste para controlar uma reação fisiológica própria.', 'Um teste', 'Refinado'),
        ),
        racialVariation(
          'albinaurico-degenerado',
          'Degenerado',
          'Sua criação sofreu alterações incompletas e imprevisíveis.',
          'Sua linhagem passou por processos artificiais instáveis. Mesmo diante das dificuldades, seus integrantes formaram comunidades e desenvolveram formas próprias de sobrevivência.',
          racialPassive('albinaurico-degenerado-sobrevivencia', 'Sobrevivência Anômala', 'Seu organismo suporta condições físicas incomuns.', 'Testes contra condições físicas incomuns em ambientes hostis.', 'Recebe vantagem em testes contra condições físicas incomuns e alterações corporais relacionadas ao ambiente hostil.', 'Degenerado'),
          racialActive('albinaurico-degenerado-reacao', 'Reação Anômala', 'Seu organismo manifesta uma adaptação temporária.', 'Estar diante de uma dificuldade física ambiental.', 'Manifesta uma adaptação temporária adequada para enfrentar a dificuldade, permitindo realizar o teste apropriado com vantagem.', 'Até 3 rodadas', 'Degenerado'),
        ),
      ],
    },

    // ========================================
    // 14. COLOSSO
    // ========================================
    {
      id: 'colosso',
      name: 'Colosso',
      descricao: 'Povo de grande porte, força física e constituição resistente.',
      historia: 'Os colossos descendem de linhagens humanoides de grande estatura, muitas vezes estabelecidas em regiões montanhosas ou afastadas. Suas comunidades valorizam resistência, proteção e tradições ancestrais.',
        basePV: 40,
  basePE: 10,
  baseAttributes: {
    forca: 12,
    destreza: 8,
    vitalidade: 12,
    tenacidade: 12,
    instinto: 8,
    conhecimento: 8,
    vontade: 10,
  },
      attributeBonuses: { forca: 2, vitalidade: 1 },
      passiva: racialPassive('colosso-constituicao', 'Constituição Colossal', 'Possui constituição física desenvolvida.', 'Testes relacionados a esforço físico intenso, impactos e resistência corporal.', 'Recebe vantagem nos testes correspondentes.', 'Colosso'),
      variacoes: [
        racialVariation(
          'colosso-sangue-antigo',
          'De Sangue Antigo',
          'Descendente de uma das linhagens mais antigas de colossos.',
          'Sua família preserva tradições antigas e histórias sobre seus antepassados. Muitos acreditam que sua linhagem guarda características de uma época anterior aos grandes reinos.',
          racialPassive('colosso-antigo-sangue', 'Sangue Resistente', 'Sua constituição resiste a alterações sobrenaturais.', 'Testes contra alterações corporais causadas por influências sobrenaturais.', 'Recebe vantagem nos testes correspondentes.', 'De Sangue Antigo'),
          racialActive('colosso-antigo-vigor', 'Vigor Ancestral', 'Utiliza sua constituição para resistir a uma condição debilitante.', 'Realizar um teste contra uma condição física debilitante.', 'Recebe vantagem no teste de resistência correspondente.', 'Um teste', 'De Sangue Antigo'),
        ),
        racialVariation(
          'colosso-montanhas',
          'Das Montanhas',
          'Cresceu em regiões de grande altitude e clima severo.',
          'Sua comunidade viveu em regiões montanhosas, onde o terreno difícil e as condições climáticas exigiam resistência e conhecimento do ambiente.',
          racialPassive('colosso-montanhas-corpo', 'Corpo das Montanhas', 'Está habituado a terrenos montanhosos.', 'Testes de Sobrevivência em regiões montanhosas.', 'Recebe vantagem em testes de Sobrevivência relacionados a terrenos montanhosos e condições climáticas severas.', 'Das Montanhas'),
          racialActive('colosso-montanhas-forca', 'Força Inabalável', 'Utiliza sua força para superar um obstáculo extraordinário.', 'Realizar um teste de Força para superar um obstáculo físico.', 'Recebe vantagem no teste correspondente.', 'Um teste', 'Das Montanhas'),
        ),
        racialVariation(
          'colosso-guardiao',
          'Guardião',
          'Descende de famílias que protegiam comunidades e fortalezas.',
          'Seus antepassados foram responsáveis por defender assentamentos, proteger passagens e manter a segurança de comunidades inteiras.',
          racialPassive('colosso-guardiao-presenca', 'Presença Protetora', 'Percebe ameaças físicas direcionadas a aliados próximos.', 'Estar observando aliados próximos.', 'Recebe vantagem em testes para perceber ameaças físicas direcionadas a aliados próximos que esteja observando.', 'Guardião'),
          racialActive('colosso-guardiao-postura', 'Postura de Proteção', 'Auxilia um aliado a resistir a uma ameaça física.', 'Estar próximo de um aliado sujeito a uma ameaça física.', 'Concede vantagem ao teste de resistência do aliado contra a ameaça física.', 'Um teste', 'Guardião'),
        ),
      ],
    },

    // ========================================
    // 15. ABISSAL
    // ========================================
    {
      id: 'abissal',
      name: 'Abissal',
      descricao: 'Povo ligado a regiões profundas, ambientes submersos e forças desconhecidas.',
      historia: 'As linhagens abissais possuem origens relacionadas a regiões profundas, sejam elas submersas ou subterrâneas. Algumas comunidades preservam características adaptadas à água, enquanto outras vivem em cavernas e lugares esquecidos.',
      basePV: 30,
  basePE: 35,
  baseAttributes: {
    forca: 8,
    destreza: 10,
    vitalidade: 9,
    tenacidade: 9,
    instinto: 12,
    conhecimento: 11,
    vontade: 11,
  },
      attributeBonuses: { instinto: 2, destreza: 1 },
      passiva: racialPassive('abissal-habitante', 'Habitante das Profundezas', 'Percebe mudanças ambientais em regiões profundas.', 'Estar em ambiente submerso ou subterrâneo.', 'Consegue perceber alterações ambientais como correntes, vibrações e movimentos próximos.', 'Abissal'),
      variacoes: [
        racialVariation(
          'abissal-submerso',
          'Submerso',
          'Descendente de comunidades que viveram em ambientes aquáticos profundos.',
          'Sua linhagem habitou regiões submersas e ruínas afundadas, desenvolvendo costumes e características adaptadas à vida na água.',
          racialPassive('abissal-submerso-adaptacao', 'Adaptação Aquática', 'Possui facilidade de movimentação na água.', 'Testes para nadar ou movimentar-se em ambientes aquáticos.', 'Recebe vantagem nos testes correspondentes.', 'Submerso'),
          racialActive('abissal-submerso-folego', 'Fôlego das Profundezas', 'Utiliza sua adaptação para permanecer submerso por mais tempo.', 'Estar em ambiente aquático.', 'Consegue permanecer submerso por um período extraordinário. O tempo exato é definido pelo mestre conforme a situação.', 'Até 3 rodadas', 'Submerso'),
        ),
        racialVariation(
          'abissal-subterraneo',
          'Subterrâneo',
          'Descendente de comunidades que habitam cavernas e regiões subterrâneas.',
          'Sua linhagem viveu em cavernas e passagens subterrâneas, onde a luminosidade reduzida e os sons distantes moldaram seus sentidos.',
          racialPassive('abissal-subterraneo-visao', 'Visão das Profundezas', 'Enxerga melhor em ambientes de baixa luminosidade.', 'Estar em ambiente pouco iluminado.', 'Consegue enxergar melhor em ambientes de pouca luz, mas não na escuridão absoluta.', 'Subterrâneo'),
          racialActive('abissal-subterraneo-sentido', 'Sentido Subterrâneo', 'Concentra seus sentidos nas vibrações do ambiente.', 'Estar em contato com uma superfície ou ambiente que transmita vibrações.', 'Recebe vantagem em um teste para perceber movimentos, vibrações ou passagens próximas.', 'Um teste', 'Subterrâneo'),
        ),
        racialVariation(
          'abissal-corrompido',
          'Corrompido',
          'Sua linhagem foi alterada por forças desconhecidas das profundezas.',
          'Sua família sofreu influência de fenômenos que emergiram das regiões profundas. As alterações resultantes variam entre indivíduos e permanecem pouco compreendidas.',
          racialPassive('abissal-corrompido-presenca', 'Presença Anômala', 'Reconhece alterações sobrenaturais em ambientes profundos.', 'Estar em regiões profundas ou observar manifestações relacionadas.', 'Recebe vantagem em testes para reconhecer mudanças sobrenaturais relacionadas às profundezas.', 'Corrompido'),
          racialActive('abissal-corrompido-eco', 'Eco das Profundezas', 'Libera uma manifestação sobrenatural que interfere na percepção próxima.', 'Estar próximo de criaturas que possam perceber a manifestação.', 'Produz uma manifestação sobrenatural que pode dificultar temporariamente a percepção de criaturas próximas. O alcance, os alvos e o teste de resistência são definidos pelo mestre.', 'Até 3 rodadas', 'Corrompido'),
        ),
      ],
    },

    // ========================================
    // 16. REVENANTE
    // ========================================
    {
      id: 'revenante',
      name: 'Revenante',
      descricao: 'Seres que retornaram da morte por acontecimentos sobrenaturais.',
      historia: 'Os revenantes possuem origens variadas, mas compartilham o fato de terem retornado após a morte. Alguns preservam lembranças de suas vidas anteriores, enquanto outros carregam alterações físicas ou espirituais que desafiam a compreensão.',
      basePV: 35,
  basePE: 20,
  baseAttributes: {
    forca: 10,
    destreza: 9,
    vitalidade: 11,
    tenacidade: 12,
    instinto: 10,
    conhecimento: 8,
    vontade: 10,
  },
      attributeBonuses: { tenacidade: 2, vitalidade: 1 },
      passiva: racialPassive('revenante-persistencia', 'Persistência da Morte', 'Seu corpo suporta o desgaste físico de maneira incomum.', 'Testes contra desgaste físico causado por esforço prolongado e exaustão.', 'Recebe vantagem nos testes correspondentes.', 'Revenante'),
      variacoes: [
        racialVariation(
          'revenante-espectral',
          'Espectral',
          'Possui uma ligação forte com manifestações espirituais.',
          'Sua linhagem está associada a acontecimentos sobrenaturais e memórias que parecem ultrapassar a existência física. Seus integrantes preservam rituais e histórias sobre o mundo espiritual.',
          racialPassive('revenante-espectral-presenca', 'Presença Silenciosa', 'Move-se discretamente em ambientes pouco movimentados.', 'Realizar testes de Furtividade em ambientes pouco movimentados.', 'Recebe vantagem em testes de Furtividade para mover-se discretamente nesses ambientes.', 'Espectral'),
          racialActive('revenante-espectral-veu', 'Véu Espectral', 'Torna sua presença menos perceptível por um breve momento.', 'Realizar um teste de Furtividade.', 'Recebe vantagem em um teste de Furtividade para evitar ser percebido.', 'Um teste', 'Espectral'),
        ),
        racialVariation(
          'revenante-putrefato',
          'Putrefato',
          'Seu corpo retornou da morte preservando sinais de deterioração.',
          'Sua linhagem retornou da morte com alterações físicas permanentes. Seus integrantes desenvolveram formas próprias de sobreviver apesar das mudanças corporais.',
          racialPassive('revenante-putrefato-carne', 'Carne Persistente', 'Seu organismo reage de maneira incomum a efeitos biológicos.', 'Testes contra doenças, infecções e efeitos biológicos.', 'Recebe vantagem nos testes correspondentes. Essa característica não concede imunidade.', 'Putrefato'),
          racialActive('revenante-putrefato-resistencia', 'Resistência dos Mortos', 'Utiliza sua persistência para enfrentar uma condição debilitante.', 'Realizar um teste contra uma condição física debilitante.', 'Recebe vantagem no teste de resistência correspondente.', 'Um teste', 'Putrefato'),
        ),
        racialVariation(
          'revenante-imortal',
          'Imortal',
          'Sua linhagem está ligada a um retorno sobrenatural persistente.',
          'Os integrantes dessa linhagem possuem relatos de retornos inexplicáveis e uma existência que parece prolongar-se além dos limites naturais. Isso não significa que sejam invulneráveis.',
          racialPassive('revenante-imortal-vontade', 'Vontade Inquebrável', 'Possui determinação resistente a influências externas.', 'Testes contra efeitos que comprometam determinação ou concentração.', 'Recebe vantagem nos testes correspondentes.', 'Imortal'),
          racialActive('revenante-imortal-ultimo', 'Último Fôlego', 'Reúne sua determinação para continuar diante de desgaste extremo.', 'Realizar um teste de resistência física para continuar uma atividade.', 'Recebe vantagem no teste de resistência correspondente.', 'Um teste', 'Imortal'),
        ),
      ],
    },
  ];
  // ==========================================
  // CLASSES E EQUIPAMENTOS
  // ==========================================

  export const CLASSES: ClassOption[] = [
    // ----------------------------------------
    // CAÇADOR DA OFICINA
    // ----------------------------------------
    {
      id: 'cacador-oficina',
      name: 'Caçador da Oficina',
      pvBase: 34,
      peBase: 10,
      proficiencies: ['luta', 'pontaria', 'sobrevivencia'],
      subclasses: [
        'Mestre da Serra',
        'Mestre da Transformação',
        'Veterano da Caçada',
      ],
      equipamentos: [
        {
          id: 'cutelo-serrado',
          imagem: cuteloSerradoImage,
          nome: 'Cutelo Serrado',
          descricao:
            'Uma arma de caça criada para enfrentar as feras de Yharnam. Sua lâmina serrilhada foi projetada para causar ferimentos profundos nas criaturas bestiais. Seu mecanismo permite alternar entre uma forma compacta e uma lâmina estendida, adaptando-se às necessidades do combate.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: 'Forma curta: 1d10; forma estendida: 1d12. Contra feras: +1d6 em qualquer forma.',
            tipoDano: 'Físico',
            alcance: 'Curto na forma curta; médio na forma estendida',
            escalonamento: 'Força + Destreza',
            requisitos: 'Nenhum',
            efeitos:
              'Arma serrilhada. Causa +1d6 de dano adicional contra feras em ambas as formas.',
          },
        },
        {
          id: 'pistola-cacador',
          imagem: pistolaCacadorImage,
          nome: 'Pistola de Caçador',
          descricao:
            'Uma arma de fogo desenvolvida para acompanhar os caçadores em suas jornadas. Apesar de seu tamanho compacto, possui precisão suficiente para interromper movimentos inimigos e criar oportunidades para ataques decisivos.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: '1d8',
            tipoDano: 'Perfurante',
            alcance: 'Longo',
            escalonamento: 'Destreza',
            requisitos: 'Nenhum',
            efeitos:
              'Consome 1 Bala de Mercúrio por disparo. Pode realizar aparos seguindo a regra padrão de aparo do sistema.',
          },
        },
        {
          id: 'traje-cacador',
          imagem: trajeCacadorImage,
          nome: 'Traje de Caçador',
          descricao:
            'Vestimentas tradicionais dos caçadores da Oficina. Seu tecido resistente e suas proteções oferecem equilíbrio entre defesa e mobilidade, permitindo que o usuário enfrente os perigos da caçada sem comprometer seus movimentos.',
          categoria: 'armadura',
          quantidade: 1,
          dadosArmadura: {
            defesa: 12,
            resistenciaFisica: '2',
            resistenciaCorte: '2',
            resistenciaPerfuracao: '1',
            resistenciaArcana: '1',
            resistenciaFogo: '1',
            resistenciaRaio: '1',
            efeitos:
              'Mobilidade do Caçador: não impõe penalidade de movimento ou esquiva.',
          },
        },
        bloodVials('frasco-sangue'),
        molotovs('coquetel-molotov'),
        mercuryBullets('balas-mercurio'),
      ],
    },

    // ----------------------------------------
    // CARRASCO
    // ----------------------------------------
    {
      id: 'carrasco',
      name: 'Carrasco',
      pvBase: 40,
      peBase: 8,
      proficiencies: ['luta', 'atletismo', 'resistencia'],
      subclasses: ['Executor', 'Guardião', 'Destruidor'],
      equipamentos: [
        {
          id: 'kirkhammer',
          imagem: kirkhammerImage,
          nome: 'Martelo Eclesiástico (Kirkhammer)',
          descricao:
            'Uma arma de origem eclesiástica, criada para os caçadores que enfrentam criaturas de grande porte. Sua estrutura permite alternar entre uma espada compacta e um enorme martelo de impacto. Na forma de martelo, concentra força suficiente para desequilibrar adversários.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: 'Espada: 1d8; martelo: 1d12',
            tipoDano: 'Espada: físico; martelo: impacto',
            alcance: 'Espada: curto; martelo: médio',
            escalonamento: 'Espada: Força + Destreza; martelo: Força',
            requisitos: 'Força mínima 3',
            efeitos:
              'Impacto Pesado: ao acertar um ataque na forma de martelo, pode tentar desequilibrar o alvo, seguindo as regras de resistência do sistema.',
          },
        },
        {
          id: 'bacamarte-cacador',
          imagem: bacamarteCacadorImage,
          nome: 'Bacamarte de Caçador',
          descricao:
            'Uma arma de fogo de cano largo, desenvolvida para disparos de curta distância. Sua munição se espalha ao ser disparada, permitindo atingir mais de um inimigo próximo. Também pode ser utilizada para aparar ataques.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: '1d10',
            tipoDano: 'Perfurante',
            alcance: 'Curto',
            escalonamento: 'Destreza',
            requisitos: 'Destreza mínima 2',
            efeitos:
              'Consome 1 Bala de Mercúrio por disparo. Pode realizar aparos pela regra padrão. Dispersão: pode atingir mais de um alvo próximo, causando dano reduzido aos alvos secundários.',
          },
        },
        {
          id: 'traje-carrasco',
          imagem: trajeCarrascoImage,
          nome: 'Traje de Carrasco',
          descricao:
            'Uma vestimenta pesada associada aos executores da Igreja. Suas camadas reforçadas oferecem proteção superior contra agressões físicas, enquanto sua aparência imponente representa autoridade e intimidação diante dos inimigos.',
          categoria: 'armadura',
          quantidade: 1,
          dadosArmadura: {
            defesa: 14,
            resistenciaFisica: '3',
            resistenciaCorte: '3',
            resistenciaPerfuracao: '2',
            resistenciaArcana: '1',
            resistenciaFogo: '2',
            resistenciaRaio: '1',
            efeitos:
              'Postura Imponente: vantagem nos testes de resistência contra intimidação.',
          },
        },
        bloodVials('frasco-sangue-carrasco'),
        molotovs('coquetel-molotov-carrasco'),
        {
          id: 'nevoa-entorpecente',
          nome: 'Névoa Entorpecente',
          descricao:
            'Um preparado especial que libera uma névoa capaz de interferir temporariamente na recuperação de criaturas atingidas. É especialmente útil contra adversários que dependem de regeneração para permanecer na batalha.',
          categoria: 'ferramenta',
          quantidade: 2,
          dadosFerramenta: {
            custo: '1 ação e 1 unidade por uso',
            efeito:
              'Dificulta temporariamente a recuperação de PV do alvo atingido. O valor exato da redução ainda será definido.',
            requisitos: 'Alcance médio',
            duracao: '2 rodadas',
          },
        },
        mercuryBullets('balas-mercurio-carrasco'),
      ],
    },

    // ----------------------------------------
    // ERRANTE
    // ----------------------------------------
    {
      id: 'errante',
      name: 'Errante',
      pvBase: 30,
      peBase: 14,
      proficiencies: ['acrobacia', 'furtividade', 'luta'],
      subclasses: ['Dançarino', 'Assassino', 'Predador'],
      equipamentos: [
        {
          id: 'laminas-misericordia',
          imagem: laminasMisericordiaImage,
          nome: 'Lâminas da Misericórdia',
          descricao:
            'Uma arma elegante e mortal, formada por duas lâminas articuladas que podem se unir em uma única arma de maior alcance. Criada para caçadores que valorizam velocidade e precisão, permite executar sequências rápidas de ataques antes que o adversário consiga reagir.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: 'Forma dupla: 1d8; forma estendida: 1d10',
            tipoDano: 'Cortante',
            alcance: 'Forma dupla: curto; forma estendida: médio',
            escalonamento: 'Destreza',
            requisitos: 'Destreza mínima 3',
            efeitos:
              'Dança das Lâminas: uma vez por turno, após acertar um ataque, pode realizar um segundo golpe com dano reduzido. A redução será definida nas regras de combate.',
          },
        },
        {
          id: 'pistola-repeticao',
          imagem: pistolaRepeticaoImage,
          nome: 'Pistola de Repetição',
          descricao:
            'Uma arma de fogo construída para disparos potentes e concentrados. Seu mecanismo permite liberar dois projéteis em uma única sequência de tiro, consumindo mais munição em troca de maior poder ofensivo. Também pode ser utilizada para aparar ataques.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: '1d10',
            tipoDano: 'Perfurante',
            alcance: 'Médio',
            escalonamento: 'Destreza',
            requisitos: 'Destreza mínima 3',
            efeitos:
              'Consome 2 Balas de Mercúrio por disparo. Pode realizar aparos pela regra padrão. Disparo Concentrado: gastar uma ação preparando o tiro concede bônus no teste de ataque; o valor será definido nas regras de combate.',
          },
        },
        {
          id: 'traje-corvo',
          imagem: trajeCorvoImage,
          nome: 'Traje de Pena de Corvo',
          descricao:
            'Vestimenta escura associada aos caçadores que atuam nas sombras. Seu manto de penas e suas camadas leves permitem movimentos discretos, sendo ideal para aproximar-se de criaturas sem chamar atenção.',
          categoria: 'armadura',
          quantidade: 1,
          dadosArmadura: {
            defesa: 12,
            resistenciaFisica: '2',
            resistenciaCorte: '2',
            resistenciaPerfuracao: '3',
            resistenciaArcana: '2',
            resistenciaFogo: '1',
            resistenciaRaio: '2',
            efeitos:
              'Passos Silenciosos: vantagem nos testes de Furtividade para aproximar-se de inimigos sem ser percebido.',
          },
        },
        {
          id: 'facas-envenenadas',
          imagem: facasEnvenenadasImage,
          nome: 'Facas Envenenadas',
          descricao:
            'Pequenas lâminas preparadas com substâncias tóxicas. São utilizadas para atingir inimigos a distância e enfraquecê-los gradualmente, tornando-se especialmente úteis contra adversários resistentes.',
          categoria: 'consumivel',
          quantidade: 3,
          dadosConsumivel: {
            efeito:
              'Causa 1d4 de dano perfurante no impacto e 1d4 de dano de veneno por rodada durante 2 rodadas. O primeiro dano de veneno acontece no início do próximo turno.',
            recuperacao: 'Nenhuma',
            duracao: '2 rodadas',
            quantidadePorUso: 1,
          },
        },
        bloodVials('frasco-sangue-errante'),
        molotovs('coquetel-molotov-errante'),
        mercuryBullets('balas-mercurio-errante'),
      ],
    },

    // ----------------------------------------
    // PISTOLEIRO
    // ----------------------------------------
    {
      id: 'pistoleiro',
      name: 'Pistoleiro',
      pvBase: 32,
      peBase: 10,
      proficiencies: ['pontaria', 'percepcao', 'investigacao'],
      subclasses: ['Atirador', 'Duelista', 'Caçador de Bestas'],
      equipamentos: [
        {
          id: 'bengala-rosario',
          imagem: bengalaRosarioImage,
          nome: 'Bengala de Linha de Rosário',
          descricao:
            'Uma arma disfarçada de bengala refinada, adequada para um caçador que prefere manter uma aparência elegante mesmo diante dos horrores da caçada. Seu mecanismo permite transformar a estrutura rígida em um chicote de lâminas, ampliando o alcance dos ataques.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: 'Bengala: 1d8; chicote: 1d10',
            tipoDano: 'Bengala: impacto; chicote: cortante',
            alcance: 'Bengala: curto; chicote: médio',
            escalonamento: 'Destreza + Conhecimento',
            requisitos: 'Destreza mínima 2',
            efeitos:
              'Alcance Flexível: na forma de chicote, possui vantagem para atingir alvos dentro do alcance médio.',
          },
        },
        {
          id: 'evelyn',
          imagem: evelynImage,
          nome: 'Evelyn',
          descricao:
            'Uma pistola elegante, associada aos nobres de Cainhurst. Sua fabricação prioriza precisão e desempenho, recompensando o atirador paciente que escolhe cuidadosamente o momento de disparar.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: '1d10',
            tipoDano: 'Perfurante',
            alcance: 'Longo',
            escalonamento: 'Destreza',
            requisitos: 'Destreza mínima 3',
            efeitos:
              'Consome 1 Bala de Mercúrio por disparo. Pode realizar aparos pela regra padrão. Precisão Cainhurst: se o caçador não se movimentar antes de disparar, recebe bônus no teste de ataque.',
          },
        },
        {
          id: 'traje-cainhurst-pistoleiro',
          imagem: trajeCainhurstPistoleiroImage,
          nome: 'Traje de Cainhurst',
          descricao:
            'Uma armadura refinada, marcada pela tradição aristocrática de Cainhurst. Sob sua aparência nobre existe uma proteção resistente, feita para suportar confrontos violentos sem perder a imponência de seus antigos proprietários.',
          categoria: 'armadura',
          quantidade: 1,
          dadosArmadura: {
            defesa: 16,
            resistenciaFisica: '4',
            resistenciaCorte: '4',
            resistenciaPerfuracao: '3',
            resistenciaArcana: '2',
            resistenciaFogo: '3',
            resistenciaRaio: '2',
            efeitos:
              'Armadura Nobre: vantagem nos testes de resistência contra empurrões e quedas.',
          },
        },
        {
          id: 'cinzas-medula',
          imagem: cinzasMedulaImage,
          nome: 'Cinzas de Medula Óssea',
          descricao:
            'Um composto especial utilizado para fortalecer temporariamente a munição das armas de fogo. Quando aplicado, aumenta a potência do próximo disparo, tornando-o mais perigoso.',
          categoria: 'consumivel',
          quantidade: 3,
          dadosConsumivel: {
            efeito:
              'Concede +1 dado de dano ao próximo disparo de arma de fogo.',
            recuperacao: 'Nenhuma',
            duracao: 'Até o próximo disparo',
            quantidadePorUso: 1,
          },
        },
        bloodVials('frasco-sangue-pistoleiro'),
        molotovs('coquetel-molotov-pistoleiro'),
        mercuryBullets('balas-mercurio-pistoleiro'),
      ],
    },

    // ----------------------------------------
    // ESTUDIOSO DO CORO
    // ----------------------------------------
    {
      id: 'estudioso-coro',
      name: 'Estudioso do Coro',
      pvBase: 28,
      peBase: 10,
      proficiencies: ['ocultismo', 'investigacao', 'medicina'],
      subclasses: ['Pesquisador', 'Astrólogo', 'Ritualista'],
      equipamentos: [
        {
          id: 'rosmarinus',
          nome: 'Rosmarinus',
          descricao:
            'Uma ferramenta arcana desenvolvida para liberar uma névoa sobrenatural concentrada. Seu mecanismo projeta uma corrente de energia que envolve o alvo, causando dano arcano enquanto permanece ativa. É uma arma que exige concentração e domínio sobre as artes ocultas.',
          categoria: 'ferramenta',
          quantidade: 1,
          dadosFerramenta: {
            custo: '2 PE por uso',
            efeito:
              'Libera uma névoa arcana que atinge um inimigo por rodada, causando 1d8 de dano arcano por rodada.',
            requisitos: 'Alcance médio; escalonamento com Conhecimento',
            duracao: 'Até 2 rodadas',
          },
        },
        {
          id: 'lanca-chamas',
          imagem: lancaChamasImage,
          nome: 'Lança-Chamas',
          descricao:
            'Um dispositivo mecânico que libera uma corrente contínua de fogo, capaz de atingir criaturas próximas e espalhar chamas sobre seus corpos. Embora tenha alcance limitado, é especialmente eficaz contra grupos de inimigos.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: '1d8',
            tipoDano: 'Fogo',
            alcance: 'Curto',
            escalonamento: 'Conhecimento',
            requisitos: 'Nenhum',
            efeitos:
              'Consome 1 Bala de Mercúrio por disparo. Possui pequena área de efeito e pode atingir inimigos próximos. Criaturas atingidas sofrem 1d4 de dano de fogo persistente no início do próximo turno.',
          },
        },
        {
          id: 'traje-coro',
          imagem: trajeCoroImage,
          nome: 'Traje do Coro',
          descricao:
            'Vestimenta utilizada pelos membros do Coro, uma organização dedicada à investigação dos Grandes. Suas vestes representam o prestígio intelectual de seus integrantes e oferecem proteção especial contra influências sobrenaturais.',
          categoria: 'armadura',
          quantidade: 1,
          dadosArmadura: {
            defesa: 12,
            resistenciaFisica: '2',
            resistenciaCorte: '1',
            resistenciaPerfuracao: '2',
            resistenciaArcana: '4',
            resistenciaFogo: '2',
            resistenciaRaio: '3',
            efeitos:
              'Mente Iluminada: vantagem nos testes de resistência contra efeitos de Conhecimento e influência mental.',
          },
        },
        {
          id: 'augurio-ebrietas',
          nome: 'Augúrio de Ebrietas',
          descricao:
            'Uma ferramenta que invoca tentáculos de origem desconhecida, manifestados por meio de uma conexão com forças além da compreensão humana. Essas extensões sobrenaturais atingem o inimigo com violência arcana e podem desequilibrá-lo.',
          categoria: 'ferramenta',
          quantidade: 1,
          dadosFerramenta: {
            custo: '4 PE por uso',
            efeito:
              'Invoca tentáculos arcanos que causam 2d8 de dano arcano e podem desequilibrar o alvo.',
            requisitos: 'Alcance médio',
            duracao: 'Instantânea',
          },
        },
        bloodVials('frasco-sangue-estudioso'),
        molotovs('coquetel-molotov-estudioso'),
        mercuryBullets('balas-mercurio-estudioso'),
      ],
    },

    // ----------------------------------------
    // HEREGE DE CAINHURST
    // ----------------------------------------
    {
      id: 'herege-cainhurst',
      name: 'Herege de Cainhurst',
      pvBase: 36,
      peBase: 10,
      proficiencies: ['luta', 'intimidacao', 'medicina'],
      subclasses: ['Sangue Nobre', 'Ritual Carmesim', 'Devorador'],
      equipamentos: [
        {
          id: 'chikage',
          imagem: chikageImage,
          nome: 'Chikage',
          descricao:
            'Uma lâmina elegante de origem oriental, preservada entre os tesouros de Cainhurst. Em sua forma comum, é uma espada precisa e mortal. Quando envolvida pelo sangue de seu portador, transforma-se em uma arma sobrenatural, capaz de causar ferimentos muito mais devastadores, mas cobrando um preço de quem a utiliza.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: 'Forma normal: 1d10; forma sanguínea: 1d12 + 1d4',
            tipoDano: 'Forma normal: cortante; forma sanguínea: sangue',
            alcance: 'Médio',
            escalonamento:
              'Forma normal: Destreza; forma sanguínea: Destreza + Conhecimento',
            requisitos: 'Destreza mínima 3 e Conhecimento mínimo 2',
            efeitos:
              'Lâmina Carmesim: a forma sanguínea causa +1d4 de dano de sangue. Cada ataque na forma sanguínea custa 1 PV ao usuário.',
          },
        },
        {
          id: 'reiterpallasch',
          imagem: reiterpallaschImage,
          nome: 'Reiterpallasch',
          descricao:
            'Uma arma refinada que combina uma espada de estocada com um mecanismo de disparo integrado. Sua construção permite alternar entre ataques de esgrima e disparos precisos, oferecendo versatilidade ao caçador. É símbolo da sofisticação marcial de Cainhurst.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: 'Espada: 1d8; disparo integrado: 1d8',
            tipoDano: 'Perfurante',
            alcance: 'Espada: curto; disparo: médio',
            escalonamento: 'Destreza',
            requisitos: 'Destreza mínima 3',
            efeitos:
              'O disparo consome 1 Bala de Mercúrio. Pode realizar aparos pela regra padrão. Estocada Precisa: após um ataque corpo a corpo bem-sucedido, pode realizar um disparo integrado como reação, pagando 1 bala.',
          },
        },
        {
          id: 'pistola-cainhurst',
          imagem: pistolaCainhurstImage,
          nome: 'Pistola de Cainhurst',
          descricao:
            'Uma arma de fogo elegante, produzida para acompanhar os cavaleiros e nobres de Cainhurst. Seu acabamento refinado esconde um mecanismo eficiente, projetado para disparos precisos e disciplinados.',
          categoria: 'arma',
          quantidade: 1,
          dadosArma: {
            dano: '1d10',
            tipoDano: 'Perfurante',
            alcance: 'Longo',
            escalonamento: 'Destreza',
            requisitos: 'Destreza mínima 3',
            efeitos:
              'Consome 1 Bala de Mercúrio por disparo. Pode realizar aparos pela regra padrão. Disparo Nobre: se o caçador não se movimentar antes de disparar, recebe bônus no teste de ataque.',
          },
        },
        {
          id: 'traje-cavaleiro-cainhurst',
          imagem: trajeCavaleiroCainhurstImage,
          nome: 'Traje de Cavaleiro de Cainhurst',
          descricao:
            'Uma armadura de tradição aristocrática, utilizada pelos cavaleiros que serviam à nobreza de Cainhurst. Suas placas resistentes oferecem proteção contra ataques físicos, enquanto seu desenho imponente preserva a imagem de uma linhagem orgulhosa e antiga.',
          categoria: 'armadura',
          quantidade: 1,
          dadosArmadura: {
            defesa: 16,
            resistenciaFisica: '4',
            resistenciaCorte: '4',
            resistenciaPerfuracao: '3',
            resistenciaArcana: '2',
            resistenciaFogo: '3',
            resistenciaRaio: '2',
            efeitos:
              'Armadura Nobre: vantagem nos testes de resistência contra empurrões e quedas.',
          },
        },
        bloodVials('frasco-sangue-herege'),
        molotovs('coquetel-molotov-herege'),
        mercuryBullets('balas-mercurio-herege'),
      ],
    },
  ];

  // ==========================================
  // ORIGENS
  // ==========================================
  export const ORIGINS: OriginOption[] = [
    {
      id: 'nobre-cainhurst',
      name: 'Nobre de Cainhurst',
      skill: 'etiqueta',
      bonus: 2,
      attributeBonuses: {
        conhecimento: 1,
        vontade: 1,
      },
    },
    {
      id: 'medico',
      name: 'Médico',
      skill: 'medicina',
      bonus: 2,
      attributeBonuses: {
        conhecimento: 1,
        instinto: 1,
      },
    },
    {
      id: 'criminoso',
      name: 'Criminoso',
      skill: 'furtividade',
      bonus: 2,
      attributeBonuses: {
        destreza: 1,
        instinto: 1,
      },
    },
    {
      id: 'militar',
      name: 'Militar',
      skill: 'armasDeFogo',
      bonus: 2,
      attributeBonuses: {
        forca: 1,
        tenacidade: 1,
      },
    },
    {
      id: 'estudioso',
      name: 'Estudioso',
      skill: 'ocultismo',
      bonus: 2,
      attributeBonuses: {
        conhecimento: 1,
        instinto: 1,
      },
    },
    {
      id: 'sobrevivente',
      name: 'Sobrevivente',
      skill: 'sobrevivencia',
      bonus: 2,
      attributeBonuses: {
        vitalidade: 1,
        instinto: 1,
      },
    },
    {
      id: 'religioso',
      name: 'Religioso',
      skill: 'religiao',
      bonus: 2,
      attributeBonuses: {
        vontade: 1,
        conhecimento: 1,
      },
    },
    {
      id: 'trabalhador',
      name: 'Trabalhador',
      skill: 'oficios',
      bonus: 2,
      attributeBonuses: {
        forca: 1,
        vitalidade: 1,
      },
    },
  ];

  // ==========================================
  // LINHAGENS
  // ==========================================

  export type LineageOption = {
    id: string;
    name: string;
  };

  export const LINEAGES: LineageOption[] = [
    {
      id: 'sangue-antigo',
      name: 'Sangue Antigo',
    },
    {
      id: 'herdeiro-da-chama',
      name: 'Herdeiro da Chama',
    },
    {
      id: 'marcado-pelo-abismo',
      name: 'Marcado pelo Abismo',
    },
    {
      id: 'sangue-dos-deuses',
      name: 'Sangue dos Deuses',
    },
    {
      id: 'nascido-da-ruina',
      name: 'Nascido da Ruína',
    },
    {
      id: 'herdeiro-das-profundezas',
      name: 'Herdeiro das Profundezas',
    },
    {
      id: 'alma-errante',
      name: 'Alma Errante',
    },
    {
      id: 'sangue-bestial',
      name: 'Sangue Bestial',
    },
  ];

  // ==========================================
  // HABILIDADES AUTOMÁTICAS
  // ==========================================

  export type AbilitySource =
    | 'raca'
    | 'classe'
    | 'subclasse'
    | 'linhagem'
    | 'origem';

  export type AbilityDefinition = HunterAbility & {
    fonte: AbilitySource;
    fonteId: string;
  };

  export const ABILITIES: AbilityDefinition[] = [
    {
      id: 'sangue-antigo-memoria',
      nome: 'Memória do Sangue',
      descricao:
        'Permite reconhecer características sobrenaturais em vestígios sanguíneos.',
      tipo: 'passiva',
      custo: 'Nenhum',
      requisitos: 'Possuir a linhagem Sangue Antigo',
      efeito:
        'Identifica se o sangue pertence a um humano ou criatura e percebe alterações ou influências sobrenaturais.',
      duracao: 'Permanente',
      origem: 'Sangue Antigo',
      fonte: 'linhagem',
      fonteId: 'sangue-antigo',
    },
    {
      id: 'sangue-antigo-ressonancia',
      nome: 'Ressonância Carmesim',
      descricao:
        'Utiliza o próprio sangue para estabelecer uma conexão com vestígios sanguíneos próximos.',
      tipo: 'ativa',
      custo: '2 PE',
      requisitos:
        'Possuir a linhagem Sangue Antigo e vestígios sanguíneos próximos',
      efeito:
        'Permite perceber a presença e seguir a direção de vestígios sanguíneos sobrenaturais em até 10 metros.',
      duracao: 'Até 10 minutos',
      origem: 'Sangue Antigo',
      fonte: 'linhagem',
      fonteId: 'sangue-antigo',
    },
  ];
