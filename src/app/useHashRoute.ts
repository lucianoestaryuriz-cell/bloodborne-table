import { useSyncExternalStore } from 'react';
import { sections, type SectionId } from './sections';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Seção atual, lida do endereço (#/mapas). Endereço desconhecido cai no Painel. */
export function useHashRoute(): SectionId {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return sections.find((s) => hash === `#/${s.id}`)?.id ?? 'painel';
}
