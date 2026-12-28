import { useSyncExternalStore } from 'react';
import { sections, type SectionId } from './sections';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Rota de desenvolvimento: existe no `npm run dev` e nos testes, fora do build final. */
export const DEMO_HASH = '#/dev/componentes';

/** Seção atual, lida do endereço (#/mapas). Endereço desconhecido cai no Painel. */
export function useHashRoute(): SectionId | 'demo' {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  if (import.meta.env.DEV && hash === DEMO_HASH) return 'demo';
  return sections.find((s) => hash === `#/${s.id}`)?.id ?? 'painel';
}
