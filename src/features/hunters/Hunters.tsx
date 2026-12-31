
import { useEffect, useState } from 'react';

import type { HunterRecord } from '../../domain/hunter/hunter';

import {
  createHunter,
  deleteHunter,
  listHunters,
  updateHunter,
} from '../../infrastructure/database/hunters';

import { Panel } from '../../ui/Panel';
import { TextField } from '../../ui/fields';
import { HunterSheet } from './HunterSheet';

function createEmptyHunter(name: string): Omit<HunterRecord, 'id'> {
  return {
    name,
    portrait: null,
    system: {
      identidade: {
        raca: '',
        classe: '',
        subclasse: '',
        linhagem: '',
        origem: '',
        idade: '',
      },

      atributos: {
        forca: { valor: 10 },
        destreza: { valor: 10 },
        vitalidade: { valor: 10 },
        tenacidade: { valor: 10 },
        instinto: { valor: 10 },
        conhecimento: { valor: 10 },
        vontade: { valor: 10 },
      },

      pericias: {
        atletismo: { treinamento: 0, bonus: 0, observacoes: '' },
        luta: { treinamento: 0, bonus: 0, observacoes: '' },
        acrobacia: { treinamento: 0, bonus: 0, observacoes: '' },
        furtividade: { treinamento: 0, bonus: 0, observacoes: '' },
        pontaria: { treinamento: 0, bonus: 0, observacoes: '' },
        arrombamento: { treinamento: 0, bonus: 0, observacoes: '' },
        resistencia: { treinamento: 0, bonus: 0, observacoes: '' },
        medicina: { treinamento: 0, bonus: 0, observacoes: '' },
        investigacao: { treinamento: 0, bonus: 0, observacoes: '' },
        ocultismo: { treinamento: 0, bonus: 0, observacoes: '' },
        religiao: { treinamento: 0, bonus: 0, observacoes: '' },
        intimidacao: { treinamento: 0, bonus: 0, observacoes: '' },
        vontade: { treinamento: 0, bonus: 0, observacoes: '' },
        percepcao: { treinamento: 0, bonus: 0, observacoes: '' },
        sobrevivencia: { treinamento: 0, bonus: 0, observacoes: '' },
        intuicao: { treinamento: 0, bonus: 0, observacoes: '' },
        etiqueta: { treinamento: 0, bonus: 0, observacoes: '' },
        armasDeFogo: { treinamento: 0, bonus: 0, observacoes: '' },
        oficios: { treinamento: 0, bonus: 0, observacoes: '' },
      },
     habilidadesAprendidas: [],

pv: { value: 10, max: 10 },
pe: { value: 0, max: 0 },
recursosInicializados: false,
defesa: 10,
ecos: 0,
movimento: '',

      equipamentos: {
        arma: [],
        armadura: [],
        consumivel: [],
        ferramenta: [],
        diversos: [],
      },

      personalidade: {
        arquetipo: '',
        virtude: '',
        defeito: '',
        motivacao: '',
        medo: '',
        conviccao: '',
        segredo: '',
      },

      sobrenatural: {
        percepcaoProibida: '',
        perturbacao: '',
        contaminacao: '',
      },

      grau: 0,
      experiencia: 0,
      historico: [],
      secoesExtras: [],
    },
  };
}

export function Hunters() {
  const [hunters, setHunters] = useState<HunterRecord[]>([]);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<HunterRecord | null>(null);
  const [isNewHunter, setIsNewHunter] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refresh() {
    setLoading(true);

    try {
      setHunters(await listHunters());
      setError('');
    } catch {
      setError('Não foi possível carregar os caçadores.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function create() {
    const cleanName = name.trim();

    if (!cleanName) {
      setError('Digite o nome do caçador.');
      return;
    }

    try {
      const id = await createHunter(createEmptyHunter(cleanName));
      const updatedHunters = await listHunters();

      setHunters(updatedHunters);
      setName('');
      setError('');

      const created = updatedHunters.find((item) => item.id === id);

    if (created) {
      setIsNewHunter(true);
      setSelected(created);
    }
    } catch {
      setError('Não foi possível criar o caçador.');
    }
  }

  async function saveHunter(hunter: HunterRecord) {
    const updated = await updateHunter(hunter.id, {
      name: hunter.name,
      portrait: hunter.portrait,
      system: hunter.system,
    });

    if (!updated) {
      throw new Error('Caçador não encontrado.');
    }

    setSelected(null);
    setIsNewHunter(false);
    await refresh();
  }

  async function remove(id: string) {
    if (!window.confirm('Deseja realmente excluir este caçador?')) {
      return;
    }

    try {
      await deleteHunter(id);

      if (selected?.id === id) {
        setSelected(null);
      }

      await refresh();
    } catch {
      setError('Não foi possível excluir o caçador.');
    }
  }

  return (
    <div className="cacadores">
      <Panel title="Registro de Caçadores">
        <p>Gerencie os caçadores registrados nesta mesa.</p>

        <div className="cacadores-formulario">
          <TextField
            label="Nome do caçador"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Digite o nome..."
            maxLength={100}
          />

          <div className="cacadores-acoes">
            <button
              type="button"
              className="botao"
              onClick={() => void create()}
            >
              Criar caçador
            </button>
          </div>

          {error && (
            <p role="alert" className="erro">
              {error}
            </p>
          )}
        </div>
      </Panel>

      {!selected && (
        <Panel title="Caçadores cadastrados">
          {loading ? (
            <p>Carregando registros...</p>
          ) : hunters.length === 0 ? (
            <p>Nenhum caçador registrado.</p>
          ) : (
            <ul className="lista-cacadores">
              {hunters.map((hunter) => (
                <li key={hunter.id}>
                  <strong>{hunter.name}</strong>

                  <div className="cacadores-acoes">
                    <button
                      type="button"
                      className="botao"
                      onClick={() => setSelected(hunter)}
                    >
                      Abrir ficha
                    </button>

                    <button
                      type="button"
                      className="botao"
                      onClick={() => void remove(hunter.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}

{selected && (
  <HunterSheet
    key={selected.id}
    hunter={selected}
    onSave={saveHunter}
    onClose={() => {
      setSelected(null);
      setIsNewHunter(false);
    }}
    isNew={isNewHunter}
  />
)}
    </div>
  );
}
