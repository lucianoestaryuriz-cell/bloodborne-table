import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

import type {
  MapRecord,
  MapMarkerRecord,
  MapMarkerCategory,
} from '../../domain/map/map';

import {
  createMapMarker,
  deleteMapMarker,
  listMapMarkers,
  updateMapMarker,
} from '../../infrastructure/database/mapMarkers';

type Props = {
  map: MapRecord;
  onClose: () => void;
};

const markerCategoryLabels: Record<MapMarkerCategory, string> = {
  regiao: 'Cidade / Região',
  npc: 'NPC',
  chefe: 'Chefe',
  masmorra: 'Masmorra',
  atalho: 'Atalho',
  secreto: 'Local secreto',
  tesouro: 'Tesouro / Item',
  perigo: 'Perigo',
};

export function MapEditor({ map, onClose }: Props) {
  const [zoom, setZoom] = useState(1);
  const [gridEnabled, setGridEnabled] = useState(false);
  const [gridSize, setGridSize] = useState(50);
  const [imageUrl, setImageUrl] = useState('');

  const [markers, setMarkers] = useState<MapMarkerRecord[]>([]);
  const [editingMarker, setEditingMarker] =
    useState<MapMarkerRecord | null>(null);

  const [markerMode, setMarkerMode] = useState(false);
  const [pendingPosition, setPendingPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);

  const [markerName, setMarkerName] = useState('');
  const [markerDescription, setMarkerDescription] = useState('');
  const [markerCategory, setMarkerCategory] =
  useState<MapMarkerCategory>('regiao');
  const [savingMarker, setSavingMarker] = useState(false);
  const [message, setMessage] = useState('');

  const imageRef = useRef<HTMLImageElement>(null);

  const [position, setPosition] = useState({
    x: 0,
    y: 0,
  });

  const [dragging, setDragging] = useState(false);

  const dragStart = useRef({
    x: 0,
    y: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    const url = URL.createObjectURL(map.image);
    setImageUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [map.image]);

  useEffect(() => {
    async function loadMarkers() {
      try {
        setMarkers(await listMapMarkers(map.id));
      } catch {
        setMessage('Não foi possível carregar os marcadores.');
      }
    }

    void loadMarkers();
  }, [map.id]);

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (markerMode || event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);

    dragStart.current = {
      x: event.clientX,
      y: event.clientY,
      originX: position.x,
      originY: position.y,
    };

    setDragging(true);
  }

  function moveDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragging) return;

    setPosition({
      x:
        dragStart.current.originX +
        (event.clientX - dragStart.current.x),
      y:
        dragStart.current.originY +
        (event.clientY - dragStart.current.y),
    });
  }

  function stopDrag() {
    setDragging(false);
  }

  function handleMapClick(event: React.MouseEvent<HTMLDivElement>) {
    if (!markerMode || !imageRef.current) return;

    const viewport = event.currentTarget.getBoundingClientRect();

    const imageX =
      (event.clientX - viewport.left - position.x) / zoom;

    const imageY =
      (event.clientY - viewport.top - position.y) / zoom;

    const image = imageRef.current;

    const x = (imageX / image.naturalWidth) * 100;
    const y = (imageY / image.naturalHeight) * 100;

    if (x < 0 || x > 100 || y < 0 || y > 100) return;

    setPendingPosition({ x, y });
    setEditingMarker(null);
    setMarkerName('');
    setMarkerDescription('');
    setMessage('');
  }

  async function handleSaveMarker() {
    if (!markerName.trim()) {
      setMessage('Informe o nome do marcador.');
      return;
    }

    if (!editingMarker && !pendingPosition) {
      return;
    }

    setSavingMarker(true);
    setMessage('');

    try {
      if (editingMarker) {
await updateMapMarker(editingMarker.id, {
  name: markerName.trim(),
  description: markerDescription.trim(),
  category: markerCategory,
});

        setMessage('Marcador atualizado com sucesso!');
      } else {
await createMapMarker({
  mapId: map.id,
  name: markerName.trim(),
  description: markerDescription.trim(),
  x: pendingPosition!.x,
  y: pendingPosition!.y,
  category: markerCategory,
});

        setMessage('Marcador salvo com sucesso!');
      }

      setMarkers(await listMapMarkers(map.id));
      setPendingPosition(null);
      setEditingMarker(null);
      setMarkerName('');
      setMarkerDescription('');
      setMarkerMode(false);
    } catch {
      setMessage('Não foi possível salvar o marcador.');
    } finally {
      setSavingMarker(false);
    }
  }

  async function handleDeleteMarker(id: string) {
    if (!window.confirm('Deseja remover este marcador?')) return;

    try {
      await deleteMapMarker(id);
      setMarkers(await listMapMarkers(map.id));
      setMessage('Marcador removido.');
    } catch {
      setMessage('Não foi possível remover o marcador.');
    }
  }

  function changeZoom(value: number) {
    setZoom((current) =>
      Math.min(3, Math.max(0.25, current + value)),
    );
  }

  function resetView() {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  }

  return (
    <div className="map-editor">
      <header className="map-editor-header">
        <div>
          <h2>{map.name}</h2>
          <p>{map.description}</p>
        </div>

        <button type="button" className="botao" onClick={onClose}>
          Fechar editor
        </button>
      </header>

      <div className="map-editor-toolbar">
        <button
          type="button"
          className="botao"
          onClick={() => changeZoom(-0.1)}
        >
          −
        </button>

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
          onClick={resetView}
        >
          Centralizar
        </button>

        <button
          type="button"
          className="botao"
          onClick={() => {
            setMarkerMode(!markerMode);
            setPendingPosition(null);
            setEditingMarker(null);
          }}
        >
          {markerMode ? 'Cancelar marcação' : 'Adicionar marcador'}
        </button>

        <label className="map-grid-toggle">
          <input
            type="checkbox"
            checked={gridEnabled}
            onChange={(event) =>
              setGridEnabled(event.target.checked)
            }
          />
          Mostrar grade
        </label>

        {gridEnabled && (
          <label>
            Célula:
            <input
              type="number"
              min={10}
              max={200}
              value={gridSize}
              onChange={(event) =>
                setGridSize(
                  Math.min(
                    200,
                    Math.max(10, Number(event.target.value) || 10),
                  ),
                )
              }
            />
            px
          </label>
        )}
      </div>

      {markerMode && (
        <p className="map-editor-hint">
          Clique em um ponto do mapa para posicionar um marcador.
        </p>
      )}

      <div
        className="map-viewport"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={stopDrag}
        onClick={handleMapClick}
        style={{
          cursor: markerMode
            ? 'crosshair'
            : dragging
              ? 'grabbing'
              : 'grab',
        }}
      >
        {imageUrl && (
          <div
            className="map-editor-canvas"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
            }}
          >
            <img
              ref={imageRef}
              src={imageUrl}
              alt={map.name}
              draggable={false}
            />

            {gridEnabled && (
              <div
                className="map-editor-grid"
                style={{
                  backgroundSize: `${gridSize}px ${gridSize}px`,
                }}
              />
            )}

            {markers.map((marker) => (
              <button
                key={marker.id}
                type="button"
                className="map-marker"
                style={{
                  left: `${marker.x}%`,
                  top: `${marker.y}%`,
                }}
                title={`${marker.name}: ${marker.description}`}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  setMarkerMode(false);
                  setPendingPosition(null);
                  setEditingMarker(marker);
                  setMarkerName(marker.name);
                  setMarkerDescription(marker.description);
                  setMarkerCategory(marker.category ?? 'regiao');
                  setMessage('');
                }}
              >
<span className="map-marker-label">
  {marker.name}
  <small>
    {markerCategoryLabels[marker.category ?? 'regiao']}
  </small>
</span>
              </button>
            ))}

            {pendingPosition && (
              <span
                className="map-marker map-marker-pending"
                style={{
                  left: `${pendingPosition.x}%`,
                  top: `${pendingPosition.y}%`,
                }}
              >
                📍
              </span>
            )}
          </div>
        )}
      </div>

      {(pendingPosition || editingMarker) && (
        <section className="map-marker-form">
          <h3>
            {editingMarker
              ? 'Editar ponto de interesse'
              : 'Novo ponto de interesse'}
          </h3>

          <label htmlFor="marker-name">Nome</label>
          <input
            id="marker-name"
            value={markerName}
            onChange={(event) => setMarkerName(event.target.value)}
            placeholder="Ex.: Lâmpada de Yharnam"
          />

          <label htmlFor="marker-category">Categoria</label>
<select
  id="marker-category"
  value={markerCategory}
  onChange={(event) =>
    setMarkerCategory(event.target.value as MapMarkerCategory)
  }
>
  <option value="regiao">Cidade / Região</option>
  <option value="npc">NPC</option>
  <option value="chefe">Chefe</option>
  <option value="masmorra">Masmorra</option>
  <option value="atalho">Atalho</option>
  <option value="secreto">Local secreto</option>
  <option value="tesouro">Tesouro / Item</option>
  <option value="perigo">Perigo</option>
</select>

          <button
            type="button"
            className="botao"
            disabled={savingMarker}
            onClick={() => void handleSaveMarker()}
          >
            {savingMarker
              ? 'Salvando...'
              : editingMarker
                ? 'Salvar alterações'
                : 'Salvar marcador'}
          </button>

          <button
            type="button"
            className="botao"
            onClick={() => {
              setPendingPosition(null);
              setEditingMarker(null);
              setMarkerName('');
              setMarkerDescription('');
            }}
          >
            Cancelar
          </button>
        </section>
      )}

      <section className="map-marker-list">
        <h3>Locais marcados ({markers.length})</h3>

        {markers.length === 0 ? (
          <p>Nenhum local marcado neste mapa.</p>
        ) : (
          markers.map((marker) => (
            <article key={marker.id} className="map-marker-item">
              <div>
<strong>{marker.name}</strong>

<p>
  Categoria: {markerCategoryLabels[marker.category ?? 'regiao']}
</p>

<p>{marker.description || 'Sem descrição.'}</p>
              </div>

              <button
                type="button"
                className="botao botao-perigo"
                onClick={() => void handleDeleteMarker(marker.id)}
              >
                Remover
              </button>
            </article>
          ))
        )}
      </section>

      {message && (
        <p role="status" className="maps-message">
          {message}
        </p>
      )}

      <p className="map-editor-hint">
        Arraste para movimentar o mapa. Use os controles para ajustar o zoom.
      </p>
    </div>
  );
}