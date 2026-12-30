
import { useEffect, useMemo, useState } from 'react';

import '../../styles/catalog.css';
import bannerArsenal from '../../assets/catalog/arsenal-banner.jpg';

import { CLASSES } from '../../domain/hunter/hunterOptions';
import type {
  ClassEquipment,
} from '../../domain/hunter/hunterOptions';

import type {
  HunterRecord,
  HunterEquipmentItem,
} from '../../domain/hunter/hunter';

import {
  listHunters,
  updateHunter,
} from '../../infrastructure/database/hunters';

type CategoryId = ClassEquipment['categoria'];

const categories: {
  id: CategoryId;
  nome: string;
  descricao: string;
  simbolo: string;
}[] = [
  {
    id: 'arma',
    nome: 'Armas',
    descricao: 'Lâminas, armas de fogo e instrumentos de caça.',
    simbolo: '⚔',
  },
  {
    id: 'armadura',
    nome: 'Armaduras',
    descricao: 'Trajes, vestimentas e proteções dos caçadores.',
    simbolo: '♜',
  },
  {
    id: 'consumivel',
    nome: 'Consumíveis',
    descricao: 'Frascos, munições e itens de utilização.',
    simbolo: '⚗',
  },
  {
    id: 'ferramenta',
    nome: 'Ferramentas',
    descricao: 'Instrumentos especiais e recursos de exploração.',
    simbolo: '⚙',
  },
  {
    id: 'diversos',
    nome: 'Diversos',
    descricao: 'Relíquias, objetos e outros artefatos.',
    simbolo: '✧',
  },
];

function getCatalogItems(): ClassEquipment[] {
  const items = new Map<string, ClassEquipment>();

  for (const hunterClass of CLASSES) {
    for (const item of hunterClass.equipamentos) {
      const key = `${item.categoria}:${item.nome.toLowerCase()}`;

      if (!items.has(key)) {
        items.set(key, item);
      }
    }
  }

  return Array.from(items.values());
}

export function Catalog() {
  const [categoria, setCategoria] = useState<CategoryId>('arma');
  const [hunters, setHunters] = useState<HunterRecord[]>([]);
  const [hunterSelecionado, setHunterSelecionado] = useState('');
  const [itemSelecionado, setItemSelecionado] =
    useState<ClassEquipment | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState('');

  const catalogItems = useMemo(() => getCatalogItems(), []);

  useEffect(() => {
    async function carregarHunters() {
      try {
        const registros = await listHunters();

        setHunters(registros);

        if (registros.length > 0) {
          setHunterSelecionado(registros[0].id);
        }
      } catch (error) {
        console.error('Erro ao carregar caçadores:', error);
        setMensagem('Não foi possível carregar os caçadores.');
      } finally {
        setCarregando(false);
      }
    }

    void carregarHunters();
  }, []);

  const itemsFiltrados = catalogItems.filter(
    (item) => item.categoria === categoria,
  );

  async function adicionarAoInventario(item: ClassEquipment) {
    if (!hunterSelecionado || salvando) {
      return;
    }

    const hunter = hunters.find(
      (registro) => registro.id === hunterSelecionado,
    );

    if (!hunter) {
      setMensagem('Caçador não encontrado.');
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

      const inventario = equipamentos[item.categoria];

      const existente = inventario.find(
        (entrada) =>
          typeof entrada !== 'string' &&
          entrada.nome.toLowerCase() === item.nome.toLowerCase(),
      );

      if (existente && typeof existente !== 'string') {
        existente.quantidade += item.quantidade;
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

        inventario.push(novoItem);
      }

      const atualizado = await updateHunter(hunter.id, {
        system: {
          ...hunter.system,
          equipamentos,
        },
      });

      if (!atualizado) {
        throw new Error('Não foi possível atualizar o caçador.');
      }

      const registros = await listHunters();
      setHunters(registros);

      setMensagem(
        `${item.nome} adicionado ao inventário de ${hunter.name}.`,
      );
    } catch (error) {
      console.error('Erro ao adicionar equipamento:', error);
      setMensagem('Erro ao adicionar equipamento ao inventário.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="catalog-page">
      <section
        className="catalog-hero"
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(7, 8, 10, 0.95),
              rgba(7, 8, 10, 0.2)
            ),
            url(${bannerArsenal})
          `,
        }}
      >
        <div className="catalog-hero-content">
          <span className="catalog-eyebrow">
            Arquivo dos Caçadores
          </span>

          <h1>ARSENAL DE ERYNDOR</h1>

          <p>
            Armas, armaduras e artefatos reunidos para aqueles
            que enfrentam os horrores da noite.
          </p>
        </div>
      </section>

      <section>
        <h2>Acervo de equipamentos</h2>

        <p>
          Explore os equipamentos conhecidos pelos caçadores
          e escolha aqueles que deseja adicionar ao seu inventário.
        </p>

        <div className="catalog-categories">
          {categories.map((category) => (
            <button
              type="button"
              className={`catalog-category ${
                categoria === category.id ? 'active' : ''
              }`}
              key={category.id}
              onClick={() => {
                setCategoria(category.id);
                setItemSelecionado(null);
                setMensagem('');
              }}
            >
              <span aria-hidden="true">{category.simbolo}</span>
              <h3>{category.nome}</h3>
              <p>{category.descricao}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="catalog-items">
        <div className="catalog-section-heading">
          <div>
            <h2>
              {categories.find((item) => item.id === categoria)?.nome}
            </h2>
            <p>{itemsFiltrados.length} equipamentos encontrados</p>
          </div>
        </div>

        <div className="catalog-grid">
          {itemsFiltrados.map((item) => (
            <article className="catalog-item-card" key={`${item.categoria}-${item.nome}`}>
              {item.imagem ? (
                <img
                  className="catalog-item-image"
                  src={item.imagem}
                  alt={item.nome}
                />
              ) : (
                <div className="catalog-item-placeholder">
                  <span>{item.nome}</span>
                </div>
              )}

              <div className="catalog-item-content">
                <h3>{item.nome}</h3>

                <p>{item.descricao}</p>

                <button
                  type="button"
                  onClick={() => {
                    window.location.hash = `#/catalogo/item/${encodeURIComponent(item.id)}`;
                  }}
                >
                  Consultar equipamento
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>


{itemSelecionado && (
  <section className="catalog-detail">
    <button
      type="button"
      className="catalog-close"
      onClick={() => setItemSelecionado(null)}
    >
      Fechar
    </button>

    <span className="catalog-eyebrow">
      Registro do Arsenal
    </span>

    <div className="catalog-inspection">
      <div className="catalog-inspection-image">
        {itemSelecionado.imagem ? (
          <img
            src={itemSelecionado.imagem}
            alt={itemSelecionado.nome}
          />
        ) : (
          <span>Imagem indisponível</span>
        )}
      </div>

      <div className="catalog-inspection-info">
        <h2>{itemSelecionado.nome}</h2>

        <p className="catalog-description">
          {itemSelecionado.descricao}
        </p>

        {itemSelecionado.dadosArma && (
          <>
            <h3>Características da arma</h3>

            <div className="catalog-stats">
              <div>
                <span>Dano</span>
                <strong>{itemSelecionado.dadosArma.dano}</strong>
              </div>

              <div>
                <span>Tipo de dano</span>
                <strong>{itemSelecionado.dadosArma.tipoDano}</strong>
              </div>

              <div>
                <span>Alcance</span>
                <strong>{itemSelecionado.dadosArma.alcance}</strong>
              </div>

              <div>
                <span>Escalonamento</span>
                <strong>{itemSelecionado.dadosArma.escalonamento}</strong>
              </div>

              <div>
                <span>Requisitos</span>
                <strong>{itemSelecionado.dadosArma.requisitos}</strong>
              </div>
            </div>

            <div className="catalog-special-effect">
              <span>Efeitos especiais</span>
              <p>{itemSelecionado.dadosArma.efeitos}</p>
            </div>
          </>
        )}

        {itemSelecionado.dadosArmadura && (
          <>
            <h3>Características da armadura</h3>

            <div className="catalog-stats">
              <div>
                <span>Defesa</span>
                <strong>{itemSelecionado.dadosArmadura.defesa}</strong>
              </div>

              <div>
                <span>Resistência física</span>
                <strong>{itemSelecionado.dadosArmadura.resistenciaFisica}</strong>
              </div>

              <div>
                <span>Resistência a corte</span>
                <strong>{itemSelecionado.dadosArmadura.resistenciaCorte}</strong>
              </div>

              <div>
                <span>Resistência a perfuração</span>
                <strong>{itemSelecionado.dadosArmadura.resistenciaPerfuracao}</strong>
              </div>

              <div>
                <span>Resistência arcana</span>
                <strong>{itemSelecionado.dadosArmadura.resistenciaArcana}</strong>
              </div>

              <div>
                <span>Resistência a fogo</span>
                <strong>{itemSelecionado.dadosArmadura.resistenciaFogo}</strong>
              </div>

              <div>
                <span>Resistência a raio</span>
                <strong>{itemSelecionado.dadosArmadura.resistenciaRaio}</strong>
              </div>
            </div>

            <div className="catalog-special-effect">
              <span>Efeitos especiais</span>
              <p>{itemSelecionado.dadosArmadura.efeitos}</p>
            </div>
          </>
        )}

        {itemSelecionado.dadosConsumivel && (
          <>
            <h3>Características do consumível</h3>

            <div className="catalog-stats">
              <div>
                <span>Recuperação</span>
                <strong>{itemSelecionado.dadosConsumivel.recuperacao}</strong>
              </div>

              <div>
                <span>Duração</span>
                <strong>{itemSelecionado.dadosConsumivel.duracao}</strong>
              </div>

              <div>
                <span>Quantidade por uso</span>
                <strong>{itemSelecionado.dadosConsumivel.quantidadePorUso}</strong>
              </div>
            </div>

            <div className="catalog-special-effect">
              <span>Efeito</span>
              <p>{itemSelecionado.dadosConsumivel.efeito}</p>
            </div>
          </>
        )}

        {itemSelecionado.dadosFerramenta && (
          <>
            <h3>Características da ferramenta</h3>

            <div className="catalog-stats">
              <div>
                <span>Custo</span>
                <strong>{itemSelecionado.dadosFerramenta.custo}</strong>
              </div>

              <div>
                <span>Requisitos</span>
                <strong>{itemSelecionado.dadosFerramenta.requisitos}</strong>
              </div>

              <div>
                <span>Duração</span>
                <strong>{itemSelecionado.dadosFerramenta.duracao}</strong>
              </div>
            </div>

            <div className="catalog-special-effect">
              <span>Efeito</span>
              <p>{itemSelecionado.dadosFerramenta.efeito}</p>
            </div>
          </>
        )}

        <div className="catalog-add-area">
          <label htmlFor="catalog-hunter">
            Adicionar ao inventário de:
          </label>

          {carregando ? (
            <p>Carregando caçadores...</p>
          ) : hunters.length === 0 ? (
            <p>Nenhum caçador cadastrado.</p>
          ) : (
            <>
              <select
                id="catalog-hunter"
                value={hunterSelecionado}
                onChange={(event) =>
                  setHunterSelecionado(event.target.value)
                }
              >
                {hunters.map((hunter) => (
                  <option key={hunter.id} value={hunter.id}>
                    {hunter.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={salvando || !hunterSelecionado}
                onClick={() =>
                  void adicionarAoInventario(itemSelecionado)
                }
              >
                {salvando ? 'Adicionando...' : 'Adicionar ao inventário'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  </section>
)}


      {mensagem && (
        <p className="catalog-message" role="status">
          {mensagem}
        </p>
      )}
    </main>
  );
}
