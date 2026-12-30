
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

import { Panel } from '../../ui/Panel';
import { useCampaign } from '../../app/CampaignContext';

import {
  createCampaignMap,
  createCampaignMapMarker,
  deleteCampaignMap,
  listCampaignMaps,
  listCampaignMapMarkers,
  setCampaignMapImagePath,
  setCampaignMapPublished,
  type CampaignMap,
  type CampaignMapMarker,
} from '../../infrastructure/supabase/maps';

import {
  uploadCampaignMapImage,
  getCampaignMapImageUrl,
  deleteCampaignMapImage,
} from '../../infrastructure/supabase/mapStorage';

interface DisplayMap extends CampaignMap {
  imageUrl: string;
}
const markerIcons: Record<CampaignMapMarker['category'], string> = {
  regiao: '🗺️',
  npc: '👤',
  chefe: '💀',
  masmorra: '🏰',
  atalho: '🚪',
  secreto: '🔮',
  tesouro: '💎',
  perigo: '⚠️',
};
export function CampaignMaps() {
  const { campaignId, role, loading: permissionLoading } = useCampaign();

  const [maps, setMaps] = useState<DisplayMap[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [selectedMap, setSelectedMap] = useState<DisplayMap | null>(null);
  const [markers, setMarkers] = useState<CampaignMapMarker[]>([]);
  const [markersLoading, setMarkersLoading] = useState(false);
  const [markerMode, setMarkerMode] = useState(false);

const [pendingPosition, setPendingPosition] = useState<{
  x: number;
  y: number;
} | null>(null);

const [markerName, setMarkerName] = useState('');
const [markerDescription, setMarkerDescription] = useState('');
const [markerCategory, setMarkerCategory] =
  useState<CampaignMapMarker['category']>('regiao');

const [savingMarker, setSavingMarker] = useState(false);
  const [zoom, setZoom] = useState(1);
const [position, setPosition] = useState({ x: 0, y: 0 });
const [dragging, setDragging] = useState(false);


const mapImageRef = useRef<HTMLImageElement>(null);

const dragStart = useRef({
  x: 0,
  y: 0,
  originX: 0,
  originY: 0,
});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const imageInput = useRef<HTMLInputElement>(null);

  const isMaster = role === 'master';

async function loadMaps() {
  if (!campaignId) {
    setMaps([]);
    setLoading(false);
    return;
  }

  setLoading(true);
  setMessage('');

  try {
    const records = await listCampaignMaps(campaignId);

    const displayedMaps = await Promise.all(
      records
        .filter((map) => map.image_path !== 'pending')
        .map(async (map) => ({
          ...map,
          imageUrl: await getCampaignMapImageUrl(map.image_path),
        })),
    );

    setMaps(displayedMaps);
  } catch (error) {
    console.error('Erro ao carregar mapas:', error);
    setMessage('Não foi possível carregar os mapas da campanha.');
  } finally {
    setLoading(false);
  }
}

async function handleSaveMarker() {
  if (!selectedMap || !pendingPosition) return;

  if (!markerName.trim()) {
    setMessage('Digite um nome para o marcador.');
    return;
  }

  setSavingMarker(true);

  try {
    await createCampaignMapMarker({
      map_id: selectedMap.id,
      name: markerName.trim(),
      description: markerDescription.trim(),
      x: pendingPosition.x,
      y: pendingPosition.y,
      category: markerCategory,
    });

    const updatedMarkers = await listCampaignMapMarkers(selectedMap.id);
    setMarkers(updatedMarkers);

    setPendingPosition(null);
    setMarkerMode(false);
    setMarkerName('');
    setMarkerDescription('');
    setMessage('Marcador salvo com sucesso!');
  } catch (error) {
    console.error('Erro ao salvar marcador:', error);
    setMessage('Não foi possível salvar o marcador.');
  } finally {
    setSavingMarker(false);
  }
}

  async function handleOpenMap(map: DisplayMap) {
    setSelectedMap(map);
    setMarkers([]);
    setMarkersLoading(true);
    setMessage('');

    try {
      const records = await listCampaignMapMarkers(map.id);
      setMarkers(records);
    } catch (error) {
      console.error('Erro ao carregar marcadores:', error);
      setMessage('Não foi possível carregar os marcadores deste mapa.');
    } finally {
      setMarkersLoading(false);
    }
  }

  function handleCloseMap() {
    setSelectedMap(null);
    setMarkers([]);
  }
    function changeZoom(value: number) {
    setZoom((current) =>
      Math.min(3, Math.max(0.25, current + value)),
    );
  }

  function resetMapView() {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  }

  function startMapDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (markerMode || event.button !== 0) return;
    if (event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);

    dragStart.current = {
      x: event.clientX,
      y: event.clientY,
      originX: position.x,
      originY: position.y,
    };

    setDragging(true);
  }

  function moveMapDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging) return;

    setPosition({
      x: dragStart.current.originX +
        event.clientX - dragStart.current.x,
      y: dragStart.current.originY +
        event.clientY - dragStart.current.y,
    });
  }

  function stopMapDrag() {
    setDragging(false);
  }
    function handleCampaignMapClick(
    event: React.MouseEvent<HTMLDivElement>,
  ) {
    if (!markerMode || !mapImageRef.current) return;

    const viewport = event.currentTarget.getBoundingClientRect();

    const imageX =
      (event.clientX - viewport.left - position.x) / zoom;

    const imageY =
      (event.clientY - viewport.top - position.y) / zoom;

    const image = mapImageRef.current;

    const x = (imageX / image.naturalWidth) * 100;
    const y = (imageY / image.naturalHeight) * 100;

    if (x < 0 || x > 100 || y < 0 || y > 100) return;

    setPendingPosition({ x, y });
    setMarkerName('');
    setMarkerDescription('');
    setMarkerCategory('regiao');
    setMessage('');
  }


  useEffect(() => {
    void loadMaps();
  }, [campaignId, role]);

  async function handleCreateMap() {
    if (!campaignId || !isMaster) return;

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

    let mapId = '';

    try {
      mapId = await createCampaignMap(campaignId, {
        name: name.trim(),
        description: description.trim(),
        width: 0,
        height: 0,
      });

      const imagePath = await uploadCampaignMapImage(
        campaignId,
        mapId,
        image,
      );

      await setCampaignMapImagePath(mapId, imagePath);

      setName('');
      setDescription('');
      setImage(null);

      if (imageInput.current) {
        imageInput.current.value = '';
      }

      setMessage('Mapa enviado para a campanha com sucesso!');

      await loadMaps();
    } catch (error) {
      console.error('Erro ao criar mapa:', error);

      if (mapId) {
        try {
          await deleteCampaignMap(mapId);
        } catch (cleanupError) {
          console.error(
            'Não foi possível limpar o mapa incompleto:',
            cleanupError,
          );
        }
      }

      setMessage('Não foi possível enviar o mapa.');
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish(map: DisplayMap) {
    if (!isMaster) return;

    try {
      await setCampaignMapPublished(map.id, !map.published);

      setMessage(
        map.published
          ? 'Mapa retirado da publicação.'
          : 'Mapa publicado para os jogadores.',
      );

      await loadMaps();
    } catch (error) {
      console.error('Erro ao alterar publicação:', error);
      setMessage('Não foi possível alterar a publicação.');
    }
  }

  async function handleDelete(map: DisplayMap) {
    if (!isMaster) return;

    if (!window.confirm(`Deseja excluir o mapa "${map.name}"?`)) {
      return;
    }

    try {
      await deleteCampaignMapImage(map.image_path);
      await deleteCampaignMap(map.id);

      setMessage('Mapa excluído da campanha.');
      await loadMaps();
    } catch (error) {
      console.error('Erro ao excluir mapa:', error);
      setMessage('Não foi possível excluir o mapa.');
    }
  }

  if (permissionLoading || loading) {
    return (
      <Panel title="Cartografia da campanha">
        <p>Consultando os mapas...</p>
      </Panel>
    );
  }

  if (!campaignId || !role) {
    return (
      <Panel title="Cartografia da campanha">
        <p>Você não possui acesso a esta campanha.</p>
      </Panel>
    );
  }

  return (
    <div className="maps-page">
      {isMaster && (
        <Panel title="Registrar mapa da campanha" variant="ornado">
          <div className="maps-form">
            <label htmlFor="campaign-map-name">
              Nome do mapa
            </label>

            <input
              id="campaign-map-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: Distrito da Catedral"
              disabled={saving}
            />

            <label htmlFor="campaign-map-description">
              Descrição
            </label>

            <textarea
              id="campaign-map-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Descreva esta região..."
              rows={3}
              disabled={saving}
            />

            <label htmlFor="campaign-map-image">
              Imagem do mapa
            </label>

            <input
              ref={imageInput}
              id="campaign-map-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setImage(event.target.files?.[0] ?? null)
              }
              disabled={saving}
            />

            <button
              type="button"
              className="botao"
              disabled={saving}
              onClick={() => void handleCreateMap()}
            >
              {saving ? 'Enviando...' : 'Enviar mapa'}
            </button>
          </div>
        </Panel>
      )}
{selectedMap && (
  <Panel title={`Visualizando: ${selectedMap.name}`}>
    <div className="campaign-map-viewer">
      <p>
        {selectedMap.description || 'Sem descrição registrada.'}
      </p>

      <button
        type="button"
        className="botao"
        onClick={handleCloseMap}
      >
        Fechar mapa
      </button>

<div className="campaign-map-viewer-toolbar">
  <button
    type="button"
    className="botao"
    onClick={() => changeZoom(-0.1)}
  >
    −
  </button>
  {markerMode && (
  <p className="map-editor-hint">
    Clique em um ponto do mapa para posicionar o marcador.
  </p>
)}

  <span>{Math.round(zoom * 100)}%</span>

  <button
    type="button"
    className="botao"
    onClick={() => changeZoom(0.1)}
  >
    +
  </button>

  <button
    type="button"
    className="botao"
    onClick={resetMapView}
  >
    Centralizar
  </button>
  {isMaster && (
  <button
    type="button"
    className="botao"
    onClick={() => {
      setMarkerMode((current) => !current);
      setPendingPosition(null);
      setMarkerName('');
      setMarkerDescription('');
    }}
  >
    {markerMode ? 'Cancelar marcação' : 'Adicionar marcador'}
  </button>
)}
</div>
  <p className="map-editor-hint">
    Clique em um ponto do mapa para posicionar o marcador.
  </p>
  {isMaster && (
  <button
    type="button"
    className="botao"
    onClick={() => {
      setMarkerMode((current) => !current);
      setPendingPosition(null);
      setMarkerName('');
      setMarkerDescription('');
    }}
     >
    {markerMode ? 'Cancelar marcação' : 'Adicionar marcador'}
  </button>

)}

{markerMode && (
  <p> className="map-editor-hint"
    Clique em um ponto do mapa para posicionar o marcador.
  </p>
)}

<div
  className="map-viewport"
  onPointerDown={startMapDrag}
  onPointerMove={moveMapDrag}
  onPointerUp={stopMapDrag}
  onPointerCancel={stopMapDrag}
  onLostPointerCapture={stopMapDrag}
  onClick={handleCampaignMapClick}
  style={{
    cursor: markerMode
      ? 'crosshair'
      : dragging
        ? 'grabbing'
        : 'grab',
  }}
>
  <div
    className="map-editor-canvas"
    style={{
      transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
    }}
  >
    <img
      ref={mapImageRef}
      src={selectedMap.imageUrl}
      alt={`Mapa: ${selectedMap.name}`}
      draggable={false}
    />

    {markers.map((marker) => (
      <span
        key={marker.id}
        className="campaign-map-viewer-marker"
        style={{
          left: `${marker.x}%`,
          top: `${marker.y}%`,
        }}
       title={marker.description}
>
  {markerIcons[marker.category]} {marker.name}
</span>
    ))}
    {pendingPosition && (
  <span
    className="campaign-map-viewer-marker"
    style={{
      left: `${pendingPosition.x}%`,
      top: `${pendingPosition.y}%`,
    }}
  >
    {markerIcons[markerCategory]} Novo marcador Novo marcador
  </span>
)}
  </div>
</div>
{isMaster && pendingPosition && (
  <div className="marker-form">
    <h3>Novo marcador</h3>

    <label>
      Nome do marcador
      <input
        type="text"
        value={markerName}
        onChange={(event) => setMarkerName(event.target.value)}
        placeholder="Ex.: Catedral de Yharnam"
      />
    </label>

    <label>
      Descrição
      <textarea
        value={markerDescription}
        onChange={(event) => setMarkerDescription(event.target.value)}
        placeholder="Descreva este local..."
      />
    </label>

    <label>
      Categoria
      <select
        value={markerCategory}
        onChange={(event) =>
          setMarkerCategory(
            event.target.value as CampaignMapMarker['category'],
          )
        }
      >
        <option value="regiao">Região</option>
        <option value="npc">NPC</option>
        <option value="chefe">Chefe</option>
        <option value="masmorra">Masmorra</option>
        <option value="atalho">Atalho</option>
        <option value="secreto">Secreto</option>
        <option value="tesouro">Tesouro</option>
        <option value="perigo">Perigo</option>
      </select>
    </label>

    <button
      type="button"
      className="botao"
      onClick={handleSaveMarker}
      disabled={savingMarker}
    >
      {savingMarker ? 'Salvando...' : 'Salvar marcador'}
    </button>

    <button
      type="button"
      className="botao"
      onClick={() => setPendingPosition(null)}
    >
      Cancelar
    </button>
  </div>
)}
      <h3>Marcadores do mapa</h3>

      {markersLoading ? (
        <p>Carregando marcadores...</p>
      ) : markers.length === 0 ? (
        <p>Nenhum marcador registrado neste mapa.</p>
      ) : (
        <ul>
          {markers.map((marker) => (
            <li key={marker.id}>
              <strong>{marker.name}</strong>
              {' — '}
              {marker.description || 'Sem descrição.'}
            </li>
          ))}
        </ul>
      )}
    </div>
  </Panel>
)}
      <Panel title="Mapas da campanha">
        {message && (
          <p role="status" className="maps-message">
            {message}
          </p>
        )}

        {maps.length === 0 ? (
          <p>Nenhum mapa disponível nesta campanha.</p>
        ) : (
          <div className="maps-grid">
            {maps.map((map) => (
              <article className="map-card" key={map.id}>
                <img
                  src={map.imageUrl}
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
  onClick={() => void handleOpenMap(map)}
>
  Abrir mapa
</button>

                  <p>
                    <strong>
                      {map.published ? 'Publicado' : 'Privado'}
                    </strong>
                  </p>

                  {isMaster && (
                    <>
                      <button
                        type="button"
                        className="botao"
                        onClick={() => void handlePublish(map)}
                      >
                        {map.published
                          ? 'Retirar publicação'
                          : 'Publicar para jogadores'}
                      </button>

                      <button
                        type="button"
                        className="botao botao-perigo"
                        onClick={() => void handleDelete(map)}
                      >
                        Excluir mapa
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
