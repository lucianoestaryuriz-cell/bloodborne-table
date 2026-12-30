
import { useEffect, useMemo, useState } from 'react';

import '../../styles/catalog.css';

import { CLASSES } from '../../domain/hunter/hunterOptions';
import type { ClassEquipment } from '../../domain/hunter/hunterOptions';

import type {
  HunterRecord,
  HunterEquipmentItem,
} from '../../domain/hunter/hunter';

import {
  listHunters,
  updateHunter,
} from '../../infrastructure/database/hunters';

function getCatalogItems(): ClassEquipment[] {
  const items = new Map<string, ClassEquipment>();

  Object.values(CLASSES).forEach((classe) => {
    classe.equipamentos.forEach((item) => {
      const chave = `${item.categoria}:${item.nome.toLowerCase()}`;

      if (!items.has(chave)) {
        items.set(chave, item);
      }
    });
  });

  return Array.from(items.values());
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string | number | undefined;
}) {
  if (value === undefined || value === '') return null;

  return (
    <div className="catalog-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function CatalogItemPage({ itemId }: { itemId: string }) {
  const item = useMemo(
    () => getCatalogItems().find((equipamento) => equipamento.id === itemId),
    [itemId],
  );

  const [hunters, setHunters] = useState<HunterRecord[]>([]);
  const [hunterSelecionado, setHunterSelecionado] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  useEffect(() => {
    let ativo = true;

    listHunters()
      .then((resultado) => {
        if (ativo) setHunters(resultado);
      })
      .catch((erro) => {
        console.error('Erro ao carregar caçadores:', erro);
        if (ativo) setMensagem('Não foi possível carregar os caçadores.');
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, []);

  async function adicionarAoInventario() {
    const hunter = hunters.find(
      (registro) => registro.id === hunterSelecionado,
    );

    if (!hunter || !item) {
      setMensagem('Selecione um caçador válido.');
      return;
    }

    setSalvando(true);
    setMensagem('');

    try {
      const equipamentos = {
        arma: [...hunter.system.equipamentos.arma],
        armadura: [...hunter.system.equipamentos.armadura],
        consumivel: [...hunter.system.equipamentos.consumivel],
        ferramenta: [...hunter.system.equipamentos.ferramenta],
        diversos: [...hunter.system.equipamentos.diversos],
      };

      const categoria = item.categoria;
console.log('Equipamento enviado ao inventário:', {
  nome: item.nome,
  imagem: item.imagem,
  categoria: item.categoria,
});
      const lista = equipamentos[categoria];

      const existente = lista.find(
        (entrada) =>
          typeof entrada !== 'string' &&
          entrada.nome.toLowerCase() === item.nome.toLowerCase(),
      );

if (existente && typeof existente !== 'string') {
  existente.quantidade += item.quantidade;
  existente.id ||= crypto.randomUUID();
  existente.imagemUrl ||= item.imagem;
  existente.descricao ||= item.descricao;
} else {
  const novoItem: HunterEquipmentItem = {
    id: crypto.randomUUID(),
    nome: item.nome,
    descricao: item.descricao,
    imagem: null,
    imagemUrl: item.imagem,
    quantidade: item.quantidade,
    automatico: false,
    origem: 'Catálogo de Eryndor',
    dadosArma: item.dadosArma,
    dadosArmadura: item.dadosArmadura,
    dadosConsumivel: item.dadosConsumivel,
    dadosFerramenta: item.dadosFerramenta,
  };

  lista.push(novoItem);
}

await updateHunter(hunter.id, {
  system: {
    ...hunter.system,
    equipamentos,
  },
});

const hunterSalvo = await listHunters();

const equipamentoSalvo = hunterSalvo
  .find((h) => h.id === hunter.id)
  ?.system.equipamentos.arma;

console.log(
  'Equipamento depois de salvar:',
  equipamentoSalvo,
);

      const atualizados = await listHunters();
      setHunters(atualizados);
      setMensagem(`${item.nome} foi adicionado ao inventário.`);
    } catch (erro) {
      console.error('Erro ao adicionar equipamento:', erro);
      setMensagem('Não foi possível adicionar o equipamento.');
    } finally {
      setSalvando(false);
    }
  }

  if (!item) {
    return (
      <section className="catalog-page">
        <p>Este equipamento não foi encontrado no catálogo.</p>
        <button
          type="button"
          onClick={() => {
            window.location.hash = '#/catalogo';
          }}
        >
          Voltar ao catálogo
        </button>
      </section>
    );
  }

  const dados: [string, string | number | undefined][] = item.dadosArma
    ? [
        ['Dano', item.dadosArma.dano],
        ['Tipo de dano', item.dadosArma.tipoDano],
        ['Alcance', item.dadosArma.alcance],
        ['Escalonamento', item.dadosArma.escalonamento],
        ['Requisitos', item.dadosArma.requisitos],
        ['Efeitos', item.dadosArma.efeitos],
      ]
    : item.dadosArmadura
      ? [
          ['Defesa', item.dadosArmadura.defesa],
          ['Resistência física', item.dadosArmadura.resistenciaFisica],
          ['Resistência a corte', item.dadosArmadura.resistenciaCorte],
          ['Resistência a perfuração', item.dadosArmadura.resistenciaPerfuracao],
          ['Resistência arcana', item.dadosArmadura.resistenciaArcana],
          ['Resistência a fogo', item.dadosArmadura.resistenciaFogo],
          ['Resistência a raio', item.dadosArmadura.resistenciaRaio],
          ['Efeitos', item.dadosArmadura.efeitos],
        ]
      : item.dadosConsumivel
        ? [
            ['Efeito', item.dadosConsumivel.efeito],
            ['Recuperação', item.dadosConsumivel.recuperacao],
            ['Duração', item.dadosConsumivel.duracao],
            ['Quantidade por uso', item.dadosConsumivel.quantidadePorUso],
          ]
        : item.dadosFerramenta
          ? [
              ['Custo', item.dadosFerramenta.custo],
              ['Efeito', item.dadosFerramenta.efeito],
              ['Requisitos', item.dadosFerramenta.requisitos],
              ['Duração', item.dadosFerramenta.duracao],
            ]
          : [];

  return (
    <section className="catalog-page">
      <button
        type="button"
        className="catalog-back"
        onClick={() => {
          window.location.hash = '#/catalogo';
        }}
      >
        ← Voltar ao Arsenal de Eryndor
      </button>

      <div className="catalog-inspection">
        <div className="catalog-inspection-image">
          {item.imagem ? (
            <img src={item.imagem} alt={item.nome} />
          ) : (
            <div className="catalog-item-placeholder">
              Imagem indisponível
            </div>
          )}
        </div>

        <div className="catalog-inspection-info">
          <span className="catalog-eyebrow">
            {item.categoria.toUpperCase()}
          </span>

          <h2>{item.nome}</h2>
          <p>{item.descricao}</p>

          <div className="catalog-stats">
            {dados.map(([label, value]) => (
              <Stat
                key={label}
                label={label}
                value={value as string | number}
              />
            ))}
          </div>

          <div className="catalog-add-area">
            <h3>Adicionar ao inventário</h3>

            {carregando ? (
              <p>Carregando caçadores...</p>
            ) : hunters.length === 0 ? (
              <p>Nenhum caçador foi encontrado.</p>
            ) : (
              <>
                <select
                  value={hunterSelecionado}
                  onChange={(event) =>
                    setHunterSelecionado(event.target.value)
                  }
                >
                  <option value="">Selecione um caçador</option>
                  {hunters.map((hunter) => (
                    <option key={hunter.id} value={hunter.id}>
                      {hunter.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={adicionarAoInventario}
                  disabled={!hunterSelecionado || salvando}
                >
                  {salvando ? 'Adicionando...' : 'Adicionar equipamento'}
                </button>
              </>
            )}

            {mensagem && (
              <p className="catalog-message" role="status">
                {mensagem}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
