
import { useEffect, useState } from 'react';

import '../../styles/maps.css';
import { Panel } from '../../ui/Panel';

import {
  createMap,
  deleteMap,
  listMaps,
} from '../../infrastructure/database/maps';

import type { MapRecord } from '../../domain/map/map';
import { MapEditor } from './MapEditor';
import { useCampaign } from '../../app/CampaignContext';

export function Maps() {
const { hasMasterAccess, loading: permissionLoading } = useCampaign();
  const [maps, setMaps] = useState<MapRecord[]>([]);
  const [selectedMap, setSelectedMap] = useState<MapRecord | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function loadMaps() {
    try {
      setMaps(await listMaps());
    } catch {
      setMessage('Não foi possível carregar os mapas.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMaps();
  }, []);

  async function handleCreateMap() {
    if (!name.trim()) {
      setMessage('Informe o nome do mapa.');
      return;
    }

    if (!image) {
      setMessage('Selecione uma imagem.');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      await createMap({
        name: name.trim(),
        description: description.trim(),
        image,
        width: 0,
        height: 0,
      });

      setName('');
      setDescription('');
      setImage(null);

      const input = document.getElementById(
        'map-image',
      ) as HTMLInputElement | null;

      if (input) input.value = '';

      setMessage('Mapa cadastrado com sucesso!');
      await loadMaps();
    } catch {
      setMessage('Erro ao cadastrar o mapa.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteMap(id: string) {
    if (!window.confirm('Deseja excluir este mapa?')) return;

    try {
      await deleteMap(id);

      if (selectedMap?.id === id) {
        setSelectedMap(null);
      }

      await loadMaps();
      setMessage('Mapa excluído.');
    } catch {
      setMessage('Não foi possível excluir o mapa.');
    }
  }
  if (permissionLoading) {
  return (
    <Panel title="Cartografia de Yharnam">
      <p>Verificando permissões...</p>
    </Panel>
  );
}

if (!hasMasterAccess) {
  return (
    <Panel title="Acesso restrito">
      <p>
        Esta área é exclusiva dos Mestres de campanha.
      </p>
    </Panel>
  );
}

  if (selectedMap) {
    return (
      <MapEditor
        map={selectedMap}
        onClose={() => setSelectedMap(null)}
      />
    );
  }

  return (
    <div className="maps-page">
      <Panel
        title="Cartografia de Yharnam"
        variant="ornado"
      >
        <p className="maps-intro">
          Registre territórios, masmorras e regiões
          descobertas durante suas caçadas.
        </p>

        <div className="maps-form">
          <label htmlFor="map-name">Nome do mapa</label>
          <input
            id="map-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex.: Distrito da Catedral"
          />

          <label htmlFor="map-description">Descrição</label>
          <textarea
            id="map-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Descreva esta região..."
            rows={3}
          />

          <label htmlFor="map-image">Imagem do mapa</label>
          <input
            id="map-image"
            type="file"
            accept="image/*"
            onChange={(event) =>
              setImage(event.target.files?.[0] ?? null)
            }
          />

          <button
            type="button"
            className="botao"
            disabled={saving}
            onClick={() => void handleCreateMap()}
          >
            {saving ? 'Registrando...' : 'Registrar mapa'}
          </button>
        </div>

        {message && (
          <p role="status" className="maps-message">
            {message}
          </p>
        )}
      </Panel>

      <Panel title="Mapas registrados">
        {loading ? (
          <p>Consultando os registros...</p>
        ) : maps.length === 0 ? (
          <p>Nenhum mapa registrado.</p>
        ) : (
          <div className="maps-grid">
            {maps.map((map) => (
              <article className="map-card" key={map.id}>
                <img
                  src={URL.createObjectURL(map.image)}
                  alt={`Mapa: ${map.name}`}
                />

                <div className="map-card-content">
                  <h3>{map.name}</h3>

                  <p>
                    {map.description || 'Sem descrição registrada.'}
                  </p>

                  <button
                    type="button"
                    className="botao"
                    onClick={() => setSelectedMap(map)}
                  >
                    Abrir mapa
                  </button>

                  <button
                    type="button"
                    className="botao botao-perigo"
                    onClick={() => void handleDeleteMap(map.id)}
                  >
                    Excluir mapa
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
