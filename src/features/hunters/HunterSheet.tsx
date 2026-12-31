
import { useEffect, useState } from 'react';
import {
  getEquipmentImage,
  saveEquipmentImage,
} from '../../infrastructure/database/equipmentImageRepository';
import type {
  HunterAbility,
  HunterAbilityType,
  HunterEquipmentItem,
  HunterRecord,
} from '../../domain/hunter/hunter';
import { ATTRIBUTE_NAMES, SKILL_NAMES } from '../../domain/hunter/hunter';
import {
  CLASSES,
  LINEAGES,
  ORIGINS,
  RACES,
} from '../../domain/hunter/hunterOptions';
import {
  calculateHunter,
  getAutomaticHunterAbilities,
  getAutomaticHunterEquipment,
} from '../../domain/hunter/hunterCalculations';

import { Panel } from '../../ui/Panel';
import { SheetWindow } from '../../ui/SheetWindow';
import { Tabs } from '../../ui/Tabs';
import { TextField, NumberField, TextAreaField } from '../../ui/fields';
import { ImageSlot } from '../../ui/ImageSlot';
import { Inventory } from '../inventory/Inventory';

import {
  BicepsFlexed,
  Footprints,
  HeartPulse,
  Shield,
  Eye,
  BookOpen,
  Flame,
} from 'lucide-react';

type Props = {
  hunter: HunterRecord;
  onSave: (hunter: HunterRecord) => Promise<void>;
  onClose: () => void;
  readOnly?: boolean;
  isNew?: boolean;
};

type AttributeName = (typeof ATTRIBUTE_NAMES)[number];
type SkillName = (typeof SKILL_NAMES)[number];
type EquipmentCategory = keyof HunterRecord['system']['equipamentos'];

type EquipmentForm = {
  nome: string;
  descricao: string;
  categoria: EquipmentCategory;
  quantidade: number;
  imagem: Blob | null;
};

const equipmentCategories: {
  key: EquipmentCategory;
  label: string;
}[] = [
  { key: 'arma', label: 'Armas' },
  { key: 'armadura', label: 'Armaduras' },
  { key: 'consumivel', label: 'Consumíveis' },
  { key: 'ferramenta', label: 'Ferramentas' },
  { key: 'diversos', label: 'Diversos' },
];

const createEmptyEquipment = (): EquipmentForm => ({
  nome: '',
  descricao: '',
  categoria: 'arma',
  quantidade: 1,
  imagem: null,
});

function EquipmentImage({
  imagem,
  imagemUrl,
  nome,
  equipmentId,
}: {
  imagem?: Blob | null;
  imagemUrl?: string;
  nome: string;
  equipmentId?: string;
}) {
  const [imageUrl, setImageUrl] = useState<string>();

  useEffect(() => {
    if (imagemUrl) {
      setImageUrl(undefined);
      return;
    }

    let active = true;
    let url: string | undefined;

    async function loadImage() {
      try {
        const storedImage =
          imagem ??
          (equipmentId
            ? await getEquipmentImage(equipmentId)
            : null);

        if (!active || !storedImage) {
          return;
        }

        url = URL.createObjectURL(storedImage);
        setImageUrl(url);
      } catch (error) {
        console.error('Erro ao carregar imagem do equipamento:', error);
      }
    }

    setImageUrl(undefined);
    void loadImage();

    return () => {
      active = false;

      if (url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [imagem, imagemUrl, equipmentId]);
console.log('Imagem do equipamento:', {
  nome,
  imagem,
  imagemUrl,
  equipmentId,
  imagemEhBlob: imagem instanceof Blob,
});
  const finalImageUrl = imagemUrl ?? imageUrl;

  if (!finalImageUrl) {
    return (
      <div className="equipamento-imagem-vazia">
        <span>Sem imagem</span>
      </div>
    );
  }

  return (
    <img
      src={finalImageUrl}
      alt={nome}
      className="equipamento-imagem"
    />
  );
}


function EquipmentDetails({ item }: { item: HunterEquipmentItem }) {
  const weapon = item.dadosArma;
  const armor = item.dadosArmadura;
  const consumable = item.dadosConsumivel;
  const tool = item.dadosFerramenta;

  if (!weapon && !armor && !consumable && !tool) {
    return null;
  }

  const Detail = ({
    label,
    value,
  }: {
    label: string;
    value: string | number | undefined;
  }) => {
    if (value === undefined || value === '') return null;

    return (
      <div className="equipamento-detalhe-item">
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    );
  };

  const Effect = ({ value }: { value: string | undefined }) => {
    if (!value) return null;

    return (
      <div className="equipamento-efeito">
        <span>Efeitos especiais</span>
        <p>{value}</p>
      </div>
    );
  };

  return (
    <div className="equipamento-detalhes">
      {weapon && (
        <section className="equipamento-detalhe-grupo">
          <h4>⚔ Dados da arma</h4>
          <div className="equipamento-detalhe-grade">
            <Detail label="Dano" value={weapon.dano} />
            <Detail label="Tipo de dano" value={weapon.tipoDano} />
            <Detail label="Alcance" value={weapon.alcance} />
            <Detail label="Escalonamento" value={weapon.escalonamento} />
            <Detail label="Requisitos" value={weapon.requisitos} />
          </div>
          <Effect value={weapon.efeitos} />
        </section>
      )}

      {armor && (
        <section className="equipamento-detalhe-grupo">
          <h4>🛡 Dados da armadura</h4>
          <div className="equipamento-detalhe-grade">
            <Detail label="Defesa" value={armor.defesa} />
            <Detail label="Resistência física" value={armor.resistenciaFisica} />
            <Detail label="Resistência a corte" value={armor.resistenciaCorte} />
            <Detail label="Resistência a perfuração" value={armor.resistenciaPerfuracao} />
            <Detail label="Resistência arcana" value={armor.resistenciaArcana} />
            <Detail label="Resistência a fogo" value={armor.resistenciaFogo} />
            <Detail label="Resistência a raio" value={armor.resistenciaRaio} />
          </div>
          <Effect value={armor.efeitos} />
        </section>
      )}

      {consumable && (
        <section className="equipamento-detalhe-grupo">
          <h4>⚗ Dados do consumível</h4>
          <div className="equipamento-detalhe-grade">
            <Detail label="Efeito" value={consumable.efeito} />
            <Detail label="Recuperação" value={consumable.recuperacao} />
            <Detail label="Duração" value={consumable.duracao} />
            <Detail label="Quantidade por uso" value={consumable.quantidadePorUso} />
          </div>
        </section>
      )}

      {tool && (
        <section className="equipamento-detalhe-grupo">
          <h4>⚙ Dados da ferramenta</h4>
          <div className="equipamento-detalhe-grade">
            <Detail label="Custo" value={tool.custo} />
            <Detail label="Efeito" value={tool.efeito} />
            <Detail label="Requisitos" value={tool.requisitos} />
            <Detail label="Duração" value={tool.duracao} />
          </div>
        </section>
      )}
    </div>
  );
}


const attributeLabels: Record<AttributeName, string> = {
  forca: 'Força',
  destreza: 'Destreza',
  vitalidade: 'Vitalidade',
  tenacidade: 'Tenacidade',
  instinto: 'Instinto',
  conhecimento: 'Conhecimento',
  vontade: 'Vontade',
};

const attributeIcons: Record<AttributeName, typeof BicepsFlexed> = {
  forca: BicepsFlexed,
  destreza: Footprints,
  vitalidade: HeartPulse,
  tenacidade: Shield,
  instinto: Eye,
  conhecimento: BookOpen,
  vontade: Flame,
};

const skillLabels: Record<SkillName, string> = {
  atletismo: 'Atletismo',
  luta: 'Luta',
  acrobacia: 'Acrobacia',
  furtividade: 'Furtividade',
  pontaria: 'Pontaria',
  arrombamento: 'Arrombamento',
  resistencia: 'Resistência',
  medicina: 'Medicina',
  investigacao: 'Investigação',
  ocultismo: 'Ocultismo',
  religiao: 'Religião',
  intimidacao: 'Intimidação',
  vontade: 'Vontade',
  percepcao: 'Percepção',
  sobrevivencia: 'Sobrevivência',
  intuicao: 'Intuição',
  etiqueta: 'Etiqueta',
  armasDeFogo: 'Armas de Fogo',
  oficios: 'Ofícios',
};

const createEmptyAbility = (): Omit<HunterAbility, 'id'> => ({
  nome: '',
  descricao: '',
  tipo: 'passiva',
  custo: '',
  requisitos: '',
  efeito: '',
  duracao: '',
  origem: '',
});

export function HunterSheet({
  hunter,
  onSave,
  onClose,
  readOnly = false,
  isNew = false,
}: Props) {
  const [draft, setDraft] = useState<HunterRecord>(() =>
    structuredClone(hunter),
  );

  const [newAbility, setNewAbility] = useState<Omit<HunterAbility, 'id'>>(
    createEmptyAbility,
  );

  const [editingAbilityId, setEditingAbilityId] = useState<string | null>(
    null,
  );

  const [newEquipment, setNewEquipment] = useState<EquipmentForm>(
    createEmptyEquipment,
  );

  const [editingEquipmentId, setEditingEquipmentId] = useState<string | null>(
    null,
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [portraitUrl, setPortraitUrl] = useState<string>();

  const selectedClass = CLASSES.find(
    (option) => option.name === draft.system.identidade.classe,
  );
  const selectedRace = RACES.find(
    (race) => race.name === draft.system.identidade.raca,
  );

  const calculations = calculateHunter(draft);

  const automaticAbilities = getAutomaticHunterAbilities(draft);
  const automaticEquipment = getAutomaticHunterEquipment(draft);

  console.log('DEBUG KIT INICIAL:', {
  classeSelecionada: draft.system.identidade.classe,
  classeEncontrada: selectedClass?.name,
  equipamentosDaClasse: selectedClass?.equipamentos,
  equipamentosGerados: automaticEquipment,
});

  async function handleAutomaticEquipmentImage(
    equipmentId: string,
    file: File,
  ) {
    try {
      await saveEquipmentImage(equipmentId, file);
      setDraft((current) => ({ ...current }));
    } catch (error) {
      console.error('Erro ao salvar imagem do equipamento:', error);
      setError('Não foi possível salvar a imagem do equipamento.');
    }
  }

  const learnedAbilities =
    draft.system.habilidadesAprendidas ?? [];

  const calculatedPvMax = selectedRace
  ? selectedRace.basePV +
    calculations.attributes.vitalidade.modifier * 5
  : draft.system.pv.max;

const calculatedPeMax = selectedRace
  ? selectedRace.basePE +
    calculations.attributes.conhecimento.modifier * 5
  : draft.system.pe.max;

  const saveLearnedAbility = () => {
    const nome = newAbility.nome.trim();

    if (!nome) {
      return;
    }

    const ability: HunterAbility = {
      ...newAbility,
      id: editingAbilityId ?? crypto.randomUUID(),
      nome,
      origem:
        newAbility.origem.trim() || 'Aprendida durante a campanha',
    };

    setDraft((current) => {
      const abilities = current.system.habilidadesAprendidas ?? [];

      const updatedAbilities = editingAbilityId
        ? abilities.map((item) =>
            item.id === editingAbilityId ? ability : item,
          )
        : [...abilities, ability];

      return {
        ...current,
        system: {
          ...current.system,
          habilidadesAprendidas: updatedAbilities,
        },
      };
    });

    setNewAbility(createEmptyAbility());
    setEditingAbilityId(null);
  };

  const editLearnedAbility = (ability: HunterAbility) => {
    const { id, ...abilityData } = ability;

    setNewAbility(abilityData);
    setEditingAbilityId(id);
  };

  const removeLearnedAbility = (id: string) => {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        habilidadesAprendidas: (
          current.system.habilidadesAprendidas ?? []
        ).filter((ability) => ability.id !== id),
      },
    }));

    if (editingAbilityId === id) {
      setNewAbility(createEmptyAbility());
      setEditingAbilityId(null);
    }
  };

  const cancelAbilityEdit = () => {
    setNewAbility(createEmptyAbility());
    setEditingAbilityId(null);
  };

  function saveManualEquipment() {
    const nome = newEquipment.nome.trim();

    if (!nome) {
      return;
    }

    const equipmentItem: HunterEquipmentItem = {
      id: editingEquipmentId ?? crypto.randomUUID(),
      nome,
      descricao: newEquipment.descricao.trim(),
      imagem: newEquipment.imagem,
      quantidade: Math.max(1, newEquipment.quantidade),
      automatico: false,
      origem: 'Adicionado manualmente',
    };

    setDraft((current) => {
      const equipment = {
        ...current.system.equipamentos,
      };

      if (editingEquipmentId) {
        for (const category of equipmentCategories) {
          equipment[category.key] = equipment[category.key].filter(
            (item) =>
              typeof item === 'string' || item.id !== editingEquipmentId,
          );
        }
      }

      equipment[newEquipment.categoria] = [
        ...equipment[newEquipment.categoria],
        equipmentItem,
      ];

      return {
        ...current,
        system: {
          ...current.system,
          equipamentos: equipment,
        },
      };
    });

    setNewEquipment(createEmptyEquipment());
    setEditingEquipmentId(null);
  }

  function editManualEquipment(
    item: HunterEquipmentItem,
    category: EquipmentCategory,
  ) {
    setNewEquipment({
      nome: item.nome,
      descricao: item.descricao,
      categoria: category,
      quantidade: item.quantidade,
      imagem: item.imagem ?? null,
    });

    setEditingEquipmentId(item.id);
  }

  function removeManualEquipment(
    id: string,
    category: EquipmentCategory,
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        equipamentos: {
          ...current.system.equipamentos,
          [category]: current.system.equipamentos[category].filter(
            (item) =>
              typeof item === 'string' || item.id !== id,
          ),
        },
      },
    }));

    if (editingEquipmentId === id) {
      setNewEquipment(createEmptyEquipment());
      setEditingEquipmentId(null);
    }
  }

  function removeLegacyEquipment(
    index: number,
    category: EquipmentCategory,
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        equipamentos: {
          ...current.system.equipamentos,
          [category]: current.system.equipamentos[category].filter(
            (_, itemIndex) => itemIndex !== index,
          ),
        },
      },
    }));
  }

  function cancelEquipmentEdit() {
    setNewEquipment(createEmptyEquipment());
    setEditingEquipmentId(null);
  }
useEffect(() => {
  if (!selectedRace) {
    return;
  }

  setDraft((current) => {
    const initializing =
      current.system.recursosInicializados === false;

    return {
      ...current,
      system: {
        ...current.system,

        pv: {
          ...current.system.pv,
          value: initializing
            ? calculatedPvMax
            : current.system.pv.value,
          max: calculatedPvMax,
        },

        pe: {
          ...current.system.pe,
          value: initializing
            ? calculatedPeMax
            : current.system.pe.value,
          max: calculatedPeMax,
        },

        recursosInicializados: true,
      },
    };
  });
}, [selectedRace, calculatedPvMax, calculatedPeMax]);




  useEffect(() => {
    if (!draft.portrait) {
      setPortraitUrl(undefined);
      return;
    }

    const url = URL.createObjectURL(draft.portrait);
    setPortraitUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [draft.portrait]);

  function updateIdentity<
    K extends keyof HunterRecord['system']['identidade'],
  >(
    key: K,
    value: HunterRecord['system']['identidade'][K],
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        identidade: {
          ...current.system.identidade,
          [key]: value,
        },
      },
    }));
  }

  function updateAttribute(key: AttributeName, value: number) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        atributos: {
          ...current.system.atributos,
          [key]: { valor: value },
        },
      },
    }));
  }

  function updateSkill(
    key: SkillName,
    field: 'treinamento' | 'bonus' | 'observacoes',
    value: number | string,
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        pericias: {
          ...current.system.pericias,
          [key]: {
            ...current.system.pericias[key],
            [field]: value,
          },
        },
      },
    }));
  }

  function updateResource(
    key: 'pv' | 'pe',
    field: 'value' | 'max',
    value: number,
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        [key]: {
          ...current.system[key],
          [field]: value,
        },
      },
    }));
  }

  function updateSystemText(
    section: 'personalidade' | 'sobrenatural',
    key: string,
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        [section]: {
          ...current.system[section],
          [key]: value,
        },
      },
    }));
  }

  function updateHistory(
    index: number,
    key: 'data' | 'grau' | 'experiencia' | 'descricao',
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      system: {
        ...current.system,
        historico: current.system.historico.map((entry, i) =>
          i === index ? { ...entry, [key]: value } : entry,
        ),
      },
    }));
  }

  async function save() {
    setSaving(true);
    setError('');

    try {
      await onSave(draft);
    } catch {
      setError('Não foi possível salvar a ficha.');
    } finally {
      setSaving(false);
    }
  }

  const tabs = [
    {
      id: 'identidade',
      label: 'Identidade',
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Identidade" variant="simples">
            <div className="grade">
              <div>
                <ImageSlot
                  src={portraitUrl}
                  alt={`Retrato de ${draft.name}`}
                />

                <TextField
                  label="Nome do caçador"
                  value={draft.name}
                  onChange={(e) =>
                    setDraft((current) => ({
                      ...current,
                      name: e.target.value,
                    }))
                  }
                />

                <label className="campo">
                  <span>Retrato</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];

                      if (file) {
                        setDraft((current) => ({
                          ...current,
                          portrait: file,
                        }));
                      }
                    }}
                  />
                  <small>
                    A imagem será armazenada localmente no banco de dados.
                  </small>
                </label>
              </div>

              <div>
                <label className="campo">
                  <span>Raça</span>
                  <select
                    value={draft.system.identidade.raca}
                    onChange={(e) => {
                      updateIdentity('raca', e.target.value);
                      updateIdentity('variacaoRacial', undefined);
                    }}
                  >
                    <option value="">Selecione uma raça</option>

                    {RACES.map((race) => (
                      <option key={race.id} value={race.name}>
                        {race.name}
                      </option>
                    ))}
                  </select>
                </label>

                {draft.system.identidade.raca === 'Humano' && (
                  <Panel
                    title="Bônus raciais — Humano"
                    variant="simples"
                  >
                    <p>
                      Escolha dois atributos diferentes para receber +1
                      em cada um e uma perícia para receber +2.
                    </p>

                    <label className="campo">
                      <span>Primeiro atributo (+1)</span>
                      <select
                        value={
                          draft.system.identidade.humanoAtributo1 ?? ''
                        }
                        onChange={(e) => {
                          const value = e.target.value as AttributeName | '';

                          updateIdentity(
                            'humanoAtributo1',
                            value || undefined,
                          );

                          if (
                            value &&
                            value === draft.system.identidade.humanoAtributo2
                          ) {
                            updateIdentity('humanoAtributo2', undefined);
                          }
                        }}
                      >
                        <option value="">Escolha um atributo</option>

                        {ATTRIBUTE_NAMES.map((key) => (
                          <option key={key} value={key}>
                            {attributeLabels[key]}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="campo">
                      <span>Segundo atributo (+1)</span>
                      <select
                        value={
                          draft.system.identidade.humanoAtributo2 ?? ''
                        }
                        onChange={(e) => {
                          const value = e.target.value as AttributeName | '';

                          updateIdentity(
                            'humanoAtributo2',
                            value || undefined,
                          );
                        }}
                      >
                        <option value="">Escolha outro atributo</option>

                        {ATTRIBUTE_NAMES
                          .filter(
                            (key) =>
                              key !== draft.system.identidade.humanoAtributo1,
                          )
                          .map((key) => (
                            <option key={key} value={key}>
                              {attributeLabels[key]}
                            </option>
                          ))}
                      </select>
                    </label>

                    <label className="campo">
                      <span>Perícia escolhida (+2)</span>
                      <select
                        value={
                          draft.system.identidade.humanoPericia ?? ''
                        }
                        onChange={(e) => {
                          const value = e.target.value as SkillName | '';

                          updateIdentity(
                            'humanoPericia',
                            value || undefined,
                          );
                        }}
                      >
                        <option value="">Escolha uma perícia</option>

                        {SKILL_NAMES.map((key) => (
                          <option key={key} value={key}>
                            {skillLabels[key]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </Panel>
                )}

                {draft.system.identidade.raca && (
                  <Panel
                    title="Variação racial"
                    variant="simples"
                  >
                    {(() => {
                      const selectedRace = RACES.find(
                        (race) =>
                          race.name === draft.system.identidade.raca,
                      );

                      const selectedVariation =
                        selectedRace?.variacoes.find(
                          (variation) =>
                            variation.id ===
                            draft.system.identidade.variacaoRacial,
                        );

                      return (
                        <>
                          <label className="campo">
                            <span>Escolha sua variação</span>

                            <select
                              value={
                                draft.system.identidade.variacaoRacial ?? ''
                              }
                              onChange={(e) =>
                                updateIdentity(
                                  'variacaoRacial',
                                  e.target.value || undefined,
                                )
                              }
                            >
                              <option value="">
                                Selecione uma variação
                              </option>

                              {selectedRace?.variacoes.map((variation) => (
                                <option
                                  key={variation.id}
                                  value={variation.id}
                                >
                                  {variation.name}
                                </option>
                              ))}
                            </select>
                          </label>

                          {selectedVariation && (
                            <>
                              <h3>{selectedVariation.name}</h3>

                              <p>{selectedVariation.descricao}</p>

                              <p>{selectedVariation.historia}</p>

                              <h4>Passiva da variação</h4>
                              <strong>
                                {selectedVariation.passiva.nome}
                              </strong>
                              <p>
                                {selectedVariation.passiva.descricao}
                              </p>
                              <p>
                                <strong>Efeito:</strong>{' '}
                                {selectedVariation.passiva.efeito}
                              </p>

                              <h4>Habilidade ativa</h4>
                              <strong>
                                {selectedVariation.ativa.nome}
                              </strong>
                              <p>
                                {selectedVariation.ativa.descricao}
                              </p>
                              <p>
                                <strong>Efeito:</strong>{' '}
                                {selectedVariation.ativa.efeito}
                              </p>
                              <p>
                                <strong>Duração:</strong>{' '}
                                {selectedVariation.ativa.duracao}
                              </p>
                              <small>
                                {selectedVariation.ativa.custo}
                              </small>
                            </>
                          )}
                        </>
                      );
                    })()}
                  </Panel>
                )}

                <label className="campo">
                  <span>Classe</span>
                  <select
                    value={draft.system.identidade.classe}
                    onChange={(e) => {
                      updateIdentity('classe', e.target.value);
                      updateIdentity('subclasse', '');
                    }}
                  >
                    <option value="">Selecione uma classe</option>

                    {CLASSES.map((option) => (
                      <option key={option.id} value={option.name}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="campo">
                  <span>Subclasse</span>
                  <select
                    value={
                      draft.system.grau >= 3
                        ? draft.system.identidade.subclasse
                        : ''
                    }
                    disabled={draft.system.grau < 3 || !selectedClass}
                    onChange={(e) =>
                      updateIdentity('subclasse', e.target.value)
                    }
                  >
                    <option value="">
                      {draft.system.grau < 3
                        ? 'Desbloqueia no grau 3'
                        : 'Selecione uma subclasse'}
                    </option>

                    {selectedClass?.subclasses.map((subclass) => (
                      <option key={subclass} value={subclass}>
                        {subclass}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="campo">
                  <span>Origem</span>
                  <select
                    value={draft.system.identidade.origem}
                    onChange={(e) =>
                      updateIdentity('origem', e.target.value)
                    }
                  >
                    <option value="">Selecione uma origem</option>

                    {ORIGINS.map((origin) => (
                      <option key={origin.id} value={origin.name}>
                        {origin.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="campo">
                  <span>Linhagem</span>
                  <select
                    value={draft.system.identidade.linhagem}
                    onChange={(e) =>
                      updateIdentity('linhagem', e.target.value)
                    }
                  >
                    <option value="">Selecione uma linhagem</option>

                    {LINEAGES.map((lineage) => (
                      <option key={lineage.id} value={lineage.name}>
                        {lineage.name}
                      </option>
                    ))}
                  </select>
                </label>

                <TextField
                  label="Idade"
                  value={draft.system.identidade.idade}
                  onChange={(e) =>
                    updateIdentity('idade', e.target.value)
                  }
                />
              </div>
            </div>
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'atributos',
      label: 'Atributos',
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Atributos" variant="simples">
            <p>
              Os valores-base podem ser editados. Os bônus raciais
              são calculados automaticamente.
            </p>

            <div className="grade-atributos">
              {ATTRIBUTE_NAMES.map((key) => {
                const calculated = calculations.attributes[key];
                const AttributeIcon = attributeIcons[key];

                return (
                  <Panel
                    key={key}
                    title={attributeLabels[key]}
                    variant="simples"
                  >
                    <div className="atributo-cabecalho">
                      <AttributeIcon
                        size={34}
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>

                    <NumberField
                      label="Valor-base"
                      min={6}
                      max={20}
                      value={calculated.base}
                      onChange={(e) =>
                        updateAttribute(key, Number(e.target.value))
                      }
                    />

                    <div className="atributo-calculo">
                      <p>
                        <span>Bônus racial:</span>
                        <strong>
                          {calculated.racialBonus > 0
                            ? `+${calculated.racialBonus}`
                            : calculated.racialBonus}
                        </strong>
                      </p>

                      <p>
                        <span>Valor final:</span>
                        <strong>{calculated.total}</strong>
                      </p>

                      <p>
                        <span>Modificador:</span>
                        <strong>
                          {calculated.modifier >= 0
                            ? `+${calculated.modifier}`
                            : calculated.modifier}
                        </strong>
                      </p>
                    </div>
                  </Panel>
                );
              })}
            </div>

            <small>
              Modificador calculado pela fórmula:
              (valor final − 10) ÷ 2, arredondado para baixo.
            </small>
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'pericias',
      label: 'Perícias',
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Perícias" variant="simples">
            <p>
              Os bônus raciais e de origem são calculados automaticamente.
              Os valores-base continuam editáveis.
            </p>

            {SKILL_NAMES.map((key) => {
              const calculated = calculations.skills[key];

              return (
                <Panel
                  key={key}
                  title={skillLabels[key]}
                  variant="simples"
                >
                  <div className="grade">
                    <NumberField
                      label="Treinamento"
                      value={calculated.training}
                      onChange={(e) =>
                        updateSkill(
                          key,
                          'treinamento',
                          Number(e.target.value),
                        )
                      }
                    />

                    <NumberField
                      label="Bônus manual"
                      value={calculated.manualBonus}
                      onChange={(e) =>
                        updateSkill(
                          key,
                          'bonus',
                          Number(e.target.value),
                        )
                      }
                    />
                  </div>

                  <div className="atributo-calculo">
                    <p>
                      <span>Bônus racial:</span>
                      <strong>
                        {calculated.racialBonus > 0
                          ? `+${calculated.racialBonus}`
                          : calculated.racialBonus}
                      </strong>
                    </p>

                    <p>
                      <span>Bônus de origem:</span>
                      <strong>
                        {calculated.originBonus > 0
                          ? `+${calculated.originBonus}`
                          : calculated.originBonus}
                      </strong>
                    </p>

                    <p>
                      <span>Proficiência de classe:</span>
                      <strong>
                        {calculated.proficient ? 'Sim' : 'Não'}
                      </strong>
                    </p>

                    <p>
                      <span>Total calculado:</span>
                      <strong>{calculated.total}</strong>
                    </p>
                  </div>

                  <TextField
                    label="Observações"
                    value={draft.system.pericias[key].observacoes}
                    onChange={(e) =>
                      updateSkill(key, 'observacoes', e.target.value)
                    }
                  />
                </Panel>
              );
            })}
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'habilidades',
      label: 'Habilidades',
      content: (
        <div>
          <Panel title="Habilidades automáticas" variant="simples">
            {automaticAbilities.length === 0 ? (
              <p>Nenhuma habilidade automática disponível.</p>
            ) : (
              automaticAbilities.map((ability) => (
                <Panel
                  key={ability.id}
                  title={ability.nome}
                  variant="simples"
                >
                  <p>{ability.descricao}</p>
                  <p><strong>Tipo:</strong> {ability.tipo}</p>
                  <p><strong>Custo:</strong> {ability.custo}</p>
                  <p><strong>Requisitos:</strong> {ability.requisitos}</p>
                  <p><strong>Efeito:</strong> {ability.efeito}</p>
                  <p><strong>Duração:</strong> {ability.duracao}</p>
                  <small>Origem: {ability.origem}</small>
                </Panel>
              ))
            )}
          </Panel>

          <Panel title="Habilidades aprendidas" variant="simples">
            {!readOnly && (
              <Panel
                title={
                  editingAbilityId
                    ? 'Editar habilidade'
                    : 'Nova habilidade'
                }
                variant="simples"
              >
                <TextField
                  label="Nome"
                  value={newAbility.nome}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      nome: e.target.value,
                    }))
                  }
                />

                <TextAreaField
                  label="Descrição"
                  value={newAbility.descricao}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      descricao: e.target.value,
                    }))
                  }
                />

                <label className="campo">
                  <span>Tipo</span>
                  <select
                    value={newAbility.tipo}
                    onChange={(e) =>
                      setNewAbility((current) => ({
                        ...current,
                        tipo: e.target.value as HunterAbilityType,
                      }))
                    }
                  >
                    <option value="passiva">Passiva</option>
                    <option value="ativa">Ativa</option>
                    <option value="reacao">Reação</option>
                    <option value="especial">Especial</option>
                  </select>
                </label>

                <TextField
                  label="Custo"
                  value={newAbility.custo}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      custo: e.target.value,
                    }))
                  }
                />

                <TextField
                  label="Requisitos"
                  value={newAbility.requisitos}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      requisitos: e.target.value,
                    }))
                  }
                />

                <TextAreaField
                  label="Efeito"
                  value={newAbility.efeito}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      efeito: e.target.value,
                    }))
                  }
                />

                <TextField
                  label="Duração"
                  value={newAbility.duracao}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      duracao: e.target.value,
                    }))
                  }
                />

                <TextField
                  label="Origem"
                  value={newAbility.origem}
                  onChange={(e) =>
                    setNewAbility((current) => ({
                      ...current,
                      origem: e.target.value,
                    }))
                  }
                />

                <button
                  type="button"
                  className="botao"
                  onClick={saveLearnedAbility}
                >
                  {editingAbilityId
                    ? 'Salvar alterações'
                    : 'Adicionar habilidade'}
                </button>

                {editingAbilityId && (
                  <button
                    type="button"
                    className="botao"
                    onClick={cancelAbilityEdit}
                  >
                    Cancelar edição
                  </button>
                )}
              </Panel>
            )}

            {learnedAbilities.length === 0 ? (
              <p>Nenhuma habilidade aprendida registrada.</p>
            ) : (
              learnedAbilities.map((ability) => (
                <Panel
                  key={ability.id}
                  title={ability.nome}
                  variant="simples"
                >
                  <p>{ability.descricao}</p>
                  <p><strong>Tipo:</strong> {ability.tipo}</p>
                  <p><strong>Custo:</strong> {ability.custo}</p>
                  <p><strong>Requisitos:</strong> {ability.requisitos}</p>
                  <p><strong>Efeito:</strong> {ability.efeito}</p>
                  <p><strong>Duração:</strong> {ability.duracao}</p>
                  <small>Origem: {ability.origem}</small>

                  {!readOnly && (
                    <div className="cacadores-acoes">
                      <button
                        type="button"
                        className="botao"
                        onClick={() => editLearnedAbility(ability)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="botao"
                        onClick={() => removeLearnedAbility(ability.id)}
                      >
                        Remover
                      </button>
                    </div>
                  )}
                </Panel>
              ))
            )}
          </Panel>
        </div>
      ),
    },

    {
      id: 'status',
      label: 'Status',
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Status do caçador" variant="simples">

<div className="recursos-cacador">
  <div className="recurso-cacador">
    <h3>♥ Pontos de vida</h3>

    <div className="recurso-cacador-valor">
      <strong>{draft.system.pv.value}</strong>
      <span>/ {calculatedPvMax} PV</span>
    </div>

    <div className="recurso-cacador-barra">
      <div
className={`recurso-cacador-progresso vida ${
  draft.system.pv.value <= calculatedPvMax * 0.25
    ? 'recurso-baixo'
    : ''
}`}
        style={{
          width: `${Math.min(
            100,
            Math.max(0, (draft.system.pv.value / Math.max(1, calculatedPvMax)) * 100),
          )}%`,
        }}
      />
    </div>

    <div className="recurso-cacador-acoes">
      <button
        type="button"
        onClick={() =>
          updateResource(
            'pv',
            'value',
            Math.max(0, draft.system.pv.value - 1),
          )
        }
      >
        −
      </button>

      <button
        type="button"
        onClick={() =>
          updateResource(
            'pv',
            'value',
            Math.min(calculatedPvMax, draft.system.pv.value + 1),
          )
        }
      >
        +
      </button>
    </div>
  </div>

  <div className="recurso-cacador">
    <h3>✦ Pontos de energia</h3>

    <div className="recurso-cacador-valor">
      <strong>{draft.system.pe.value}</strong>
      <span>/ {calculatedPeMax} PE</span>
    </div>

    <div className="recurso-cacador-barra">
      <div
       className={`recurso-cacador-progresso energia ${
  draft.system.pe.value <= calculatedPeMax * 0.25
    ? 'recurso-baixo'
    : ''
}`}
        style={{
          width: `${Math.min(
            100,
            Math.max(0, (draft.system.pe.value / Math.max(1, calculatedPeMax)) * 100),
          )}%`,
        }}
      />
    </div>

    <div className="recurso-cacador-acoes">
      <button
        type="button"
        onClick={() =>
          updateResource(
            'pe',
            'value',
            Math.max(0, draft.system.pe.value - 1),
          )
        }
      >
        −
      </button>

      <button
        type="button"
        onClick={() =>
          updateResource(
            'pe',
            'value',
            Math.min(calculatedPeMax, draft.system.pe.value + 1),
          )
        }
      >
        +
      </button>
    </div>
  </div>
</div>



            <h3>Pontos de energia</h3>

            <div className="grade">
              <NumberField
                label="PE atuais"
                value={draft.system.pe.value}
                onChange={(e) =>
                  updateResource('pe', 'value', Number(e.target.value))
                }
              />

              <div className="campo">
                <span>PE máximos calculados</span>
                <strong>{calculatedPeMax}</strong>
              </div>
            </div>

            <NumberField
              label="Defesa"
              value={draft.system.defesa}
              onChange={(e) =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    defesa: Number(e.target.value),
                  },
                }))
              }
            />

            <NumberField
              label="Ecos de sangue"
              value={draft.system.ecos}
              onChange={(e) =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    ecos: Number(e.target.value),
                  },
                }))
              }
            />

            <TextField
              label="Movimento"
              value={draft.system.movimento}
              onChange={(e) =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    movimento: e.target.value,
                  },
                }))
              }
            />

            <NumberField
              label="Grau"
              value={draft.system.grau}
              onChange={(e) =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    grau: Number(e.target.value),
                  },
                }))
              }
            />

            <NumberField
              label="Experiência"
              value={draft.system.experiencia}
              onChange={(e) =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    experiencia: Number(e.target.value),
                  },
                }))
              }
            />
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'personalidade',
      label: 'Personalidade',
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Personalidade" variant="simples">
            {([
              ['arquetipo', 'Arquétipo'],
              ['virtude', 'Virtude'],
              ['defeito', 'Defeito'],
              ['motivacao', 'Motivação'],
              ['medo', 'Medo'],
              ['conviccao', 'Convicção'],
              ['segredo', 'Segredo'],
            ] as const).map(([key, label]) => (
              <TextAreaField
                key={key}
                label={label}
                value={draft.system.personalidade[key]}
                onChange={(e) =>
                  updateSystemText('personalidade', key, e.target.value)
                }
              />
            ))}
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'sobrenatural',
      label: 'Sobrenatural',
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Aspectos sobrenaturais" variant="simples">
            {([
              ['percepcaoProibida', 'Percepção proibida'],
              ['perturbacao', 'Perturbação'],
              ['contaminacao', 'Contaminação'],
            ] as const).map(([key, label]) => (
              <TextAreaField
                key={key}
                label={label}
                value={draft.system.sobrenatural[key]}
                onChange={(e) =>
                  updateSystemText('sobrenatural', key, e.target.value)
                }
              />
            ))}
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'equipamentos',
      label: 'Equipamentos',
      content: (
        <div className="ficha-equipamentos">
          <Panel title="Kit inicial da classe" variant="simples">
            <p>
              Estes equipamentos são concedidos automaticamente pela classe
              selecionada. Eles não são misturados ao inventário manual.
            </p>

            {!selectedClass ? (
              <p>Selecione uma classe para visualizar o kit inicial.</p>
            ) : (
              <>
                <h3>{selectedClass.name}</h3>

                {equipmentCategories.map(({ key, label }) => {
                  const items = automaticEquipment[key];

                  if (items.length === 0) {
                    return null;
                  }

                  return (
                    <div key={key}>
                      <h4>{label}</h4>

                      {items.map((item, index) => {
                        if (typeof item === 'string') {
                          return (
                            <Panel
                              key={`${key}-${index}`}
                              title={item}
                              variant="simples"
                            >
                              <small>Equipamento automático da classe.</small>
                            </Panel>
                          );
                        }

                        return (
                          <Panel
                            key={item.id}
                            title={item.nome}
                            variant="simples"
                          >
                            <EquipmentImage
                              imagem={item.imagem}
                              imagemUrl={item.imagemUrl}
                              nome={item.nome}
                              equipmentId={item.id}
                            />

                            {!readOnly && (
                              <label className="equipamento-upload">
                                <span>Adicionar ou trocar imagem</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(event) => {
                                    const file = event.target.files?.[0];

                                    if (file) {
                                      void handleAutomaticEquipmentImage(
                                        item.id,
                                        file,
                                      );
                                    }

                                    event.target.value = '';
                                  }}
                                />
                              </label>
                            )}

                            <p>{item.descricao}</p>

                            <EquipmentDetails item={item} />

                            <p>
                              <strong>Quantidade:</strong> {item.quantidade}
                            </p>
                            <small>Equipamento automático da classe.</small>
                          </Panel>
                        );
                      })}
                    </div>
                  );
                })}
              </>
            )}
          </Panel>

          {!readOnly && (
            <Panel
              title={
                editingEquipmentId
                  ? 'Editar equipamento'
                  : 'Adicionar equipamento'
              }
              variant="simples"
            >
              <TextField
                label="Nome do equipamento"
                value={newEquipment.nome}
                onChange={(e) =>
                  setNewEquipment((current) => ({
                    ...current,
                    nome: e.target.value,
                  }))
                }
              />

              <TextAreaField
                label="Descrição"
                value={newEquipment.descricao}
                onChange={(e) =>
                  setNewEquipment((current) => ({
                    ...current,
                    descricao: e.target.value,
                  }))
                }
              />

              <label className="campo">
                <span>Categoria</span>
                <select
                  value={newEquipment.categoria}
                  onChange={(e) =>
                    setNewEquipment((current) => ({
                      ...current,
                      categoria: e.target.value as EquipmentCategory,
                    }))
                  }
                >
                  {equipmentCategories.map(({ key, label }) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <NumberField
                label="Quantidade"
                min={1}
                value={newEquipment.quantidade}
                onChange={(e) =>
                  setNewEquipment((current) => ({
                    ...current,
                    quantidade: Math.max(1, Number(e.target.value)),
                  }))
                }
              />

              <label className="campo">
                <span>Imagem do equipamento</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file) {
                      setNewEquipment((current) => ({
                        ...current,
                        imagem: file,
                      }));
                    }
                  }}
                />
                <small>
                  A imagem será armazenada localmente para funcionar offline.
                </small>
              </label>

              {newEquipment.imagem && (
                <EquipmentImage
                  imagem={newEquipment.imagem}
                  nome={newEquipment.nome || 'Prévia do equipamento'}
                />
              )}

              <button
                type="button"
                className="botao"
                onClick={saveManualEquipment}
                disabled={!newEquipment.nome.trim()}
              >
                {editingEquipmentId
                  ? 'Salvar alterações'
                  : 'Adicionar ao inventário'}
              </button>

              {editingEquipmentId && (
                <button
                  type="button"
                  className="botao"
                  onClick={cancelEquipmentEdit}
                >
                  Cancelar edição
                </button>
              )}
            </Panel>
          )}

          <Panel title="Inventário manual" variant="simples">
            <p>
              Estes são os equipamentos adicionados manualmente. Eles
              permanecem na ficha mesmo quando a classe é alterada.
            </p>

            {equipmentCategories.map(({ key, label }) => {
              const items = draft.system.equipamentos[key];

              if (items.length === 0) {
                return null;
              }

              return (
                <div key={key}>
                  <h3>{label}</h3>

                  {items.map((item, index) => {
                    if (typeof item === 'string') {
                      return (
                        <Panel
                          key={`${key}-legado-${index}`}
                          title={item}
                          variant="simples"
                        >
                          <small>
                            Item antigo do inventário.
                          </small>

                          {!readOnly && (
                            <button
                              type="button"
                              className="botao"
                              onClick={() =>
                                removeLegacyEquipment(index, key)
                              }
                            >
                              Remover
                            </button>
                          )}
                        </Panel>
                      );
                    }

                    return (
                      <Panel
                        key={item.id}
                        title={item.nome}
                        variant="simples"
                      >
<EquipmentImage
  imagem={item.imagem}
  imagemUrl={item.imagemUrl}
  nome={item.nome}
  equipmentId={item.id}
/>

                        <p>{item.descricao || 'Sem descrição.'}</p>
                        <EquipmentDetails item={item} />

                        <p>
                          <strong>Quantidade:</strong> {item.quantidade}
                        </p>

                        <small>{item.origem}</small>

                        {!readOnly && (
                          <div className="cacadores-acoes">
                            <button
                              type="button"
                              className="botao"
                              onClick={() =>
                                editManualEquipment(item, key)
                              }
                            >
                              Editar
                            </button>

                            <button
                              type="button"
                              className="botao"
                              onClick={() =>
                                removeManualEquipment(item.id, key)
                              }
                            >
                              Remover
                            </button>
                          </div>
                        )}
                      </Panel>
                    );
                  })}
                </div>
              );
            })}

            {equipmentCategories.every(
              ({ key }) => draft.system.equipamentos[key].length === 0,
            ) && (
              <p>Nenhum equipamento manual registrado.</p>
            )}
          </Panel>
        </div>
      ),
    },

    {
      id: 'biografia',
      label: 'Biografia', 
      content: (
        <fieldset disabled={readOnly} className="ficha-readonly">
          <Panel title="Histórico" variant="simples">
            
            {draft.system.historico.map((entry, index) => (
              <Panel
                key={index}
                title={`Registro ${index + 1}`}
                variant="simples"
              >
                <TextField
                  label="Data"
                  value={entry.data}
                  onChange={(e) =>
                    updateHistory(index, 'data', e.target.value)
                  }
                />

                <TextField
                  label="Grau"
                  value={entry.grau}
                  onChange={(e) =>
                    updateHistory(index, 'grau', e.target.value)
                  }
                />

                <TextField
                  label="Experiência"
                  value={entry.experiencia}
                  onChange={(e) =>
                    updateHistory(index, 'experiencia', e.target.value)
                  }
                />

                <TextAreaField
                  label="Descrição"
                  value={entry.descricao}
                  onChange={(e) =>
                    updateHistory(index, 'descricao', e.target.value)
                  }
                />

                <button
                  type="button"
                  className="botao"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      system: {
                        ...current.system,
                        historico: current.system.historico.filter(
                          (_, i) => i !== index,
                        ),
                      },
                    }))
                  }
                >
                  Remover registro
                </button>
              </Panel>
            ))}

            <button
              type="button"
              className="botao"
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    historico: [
                      ...current.system.historico,
                      {
                        data: '',
                        grau: '',
                        experiencia: '',
                        descricao: '',
                      },
                    ],
                  },
                }))
              }
            >
              Adicionar registro
            </button>

            {draft.system.secoesExtras.map((section, index) => (
              <Panel
                key={index}
                title={section.title || `Seção extra ${index + 1}`}
                variant="simples"
              >
                <TextField
                  label="Título"
                  value={section.title}
                  onChange={(e) =>
                    setDraft((current) => ({
                      ...current,
                      system: {
                        ...current.system,
                        secoesExtras: current.system.secoesExtras.map(
                          (item, i) =>
                            i === index
                              ? { ...item, title: e.target.value }
                              : item,
                        ),
                      },
                    }))
                  }
                />

                <TextAreaField
                  label="Conteúdo"
                  value={section.content}
                  onChange={(e) =>
                    setDraft((current) => ({
                      ...current,
                      system: {
                        ...current.system,
                        secoesExtras: current.system.secoesExtras.map(
                          (item, i) =>
                            i === index
                              ? { ...item, content: e.target.value }
                              : item,
                        ),
                      },
                    }))
                  }
                />

                <button
                  type="button"
                  className="botao"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      system: {
                        ...current.system,
                        secoesExtras: current.system.secoesExtras.filter(
                          (_, i) => i !== index,
                        ),
                      },
                    }))
                  }
                >
                  Remover seção
                </button>
              </Panel>
            ))}

            <button
              type="button"
              className="botao"
              onClick={() =>
                setDraft((current) => ({
                  ...current,
                  system: {
                    ...current.system,
                    secoesExtras: [
                      ...current.system.secoesExtras,
                      { title: '', content: '' },
                    ],
                  },
                }))
              }
            >
              Adicionar seção extra
            </button>
          </Panel>
        </fieldset>
      ),
    },

    {
      id: 'inventario',
      label: 'Inventário',
      content: (
        <Inventory
          hunterId={hunter.id}
          readOnly={readOnly}
          initialEquipment={automaticEquipment}
        />
      ),
    },
  ];

  return (
    <div className="ficha-bloodborne">
      <SheetWindow
        title={`Ficha: ${draft.name}`}
        onClose={onClose}
        fullScreen
      >
        <Tabs
          label="Abas da ficha do caçador"
          tabs={tabs.filter((tab) =>
  isNew
    ? tab.id !== 'inventario'
    : tab.id !== 'equipamentos',
)}
        />

        {error && (
          <p role="alert" className="erro">
            {error}
          </p>
        )}

        <div className="cacadores-acoes ficha-acoes">
          {!readOnly && (
            <button
              type="button"
              className="botao"
              disabled={saving}
              onClick={() => void save()}
            >
              {saving ? 'Salvando...' : 'Salvar ficha'}
            </button>
          )}

          <button
            type="button"
            className="botao"
            onClick={onClose}
          >
            Fechar
          </button>
        </div>
      </SheetWindow>
    </div>
  );
}
