
import { useSyncExternalStore } from 'react';
import { sections, type SectionId } from './sections';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Rota de desenvolvimento. */
export const DEMO_HASH = '#/dev/componentes';

export type AppRoute =
  | SectionId
  | 'demo'
  | `campanha:${string}`
  | `inventario:${string}`
  | `catalogo-item:${string}`
  | `entrar:${string}`;

export function useHashRoute(): AppRoute {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
  );

  if (import.meta.env.DEV && hash === DEMO_HASH) {
    return 'demo';
  }

  const convite = hash.match(/^#\/entrar\?token=([^&]+)$/);

  if (convite) {
    return `entrar:${decodeURIComponent(convite[1])}`;
  }

  const campanha = hash.match(/^#\/campanha\/([a-f0-9-]+)$/i);

  if (campanha) {
    return `campanha:${campanha[1]}`;
  }

  const inventario = hash.match(/^#\/inventario\/([a-f0-9-]+)$/i);

  if (inventario) {
    return `inventario:${inventario[1]}`;
  }

  const itemCatalogo = hash.match(/^#\/catalogo\/item\/([^/]+)$/);

  if (itemCatalogo) {
    return `catalogo-item:${decodeURIComponent(itemCatalogo[1])}`;
  }

  return sections.find((s) => hash === `#/${s.id}`)?.id ?? 'painel';
}
