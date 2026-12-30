
import { useEffect, useRef, type ReactNode } from 'react';
import { SideMenu } from './SideMenu';
import { sections, type SectionId } from './sections';
import type { AppRoute } from './useHashRoute';

export function AppShell({
  current,
  children,
}: {
  current: AppRoute;
  children: ReactNode;
}) {
  const main = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

const title =
  current.startsWith('catalogo-item:')
    ? 'Catálogo'
    : typeof current === 'string' && current.startsWith('campanha:')
      ? 'Campanha'
      : sections.find((s) => s.id === current)?.label ??
        'Componentes (desenvolvimento)';

  const previous = useRef(title);

  useEffect(() => {
    if (previous.current !== title) {
      heading.current?.focus();
    }

    previous.current = title;
    document.title = `${title} | Bloodborne Table`;
  }, [title]);

const menuCurrent: SectionId | 'demo' =
  current === 'demo'
    ? 'demo'
    : current.startsWith('campanha:')
      ? 'painel'
      : current.startsWith('catalogo-item:')
        ? 'catalogo'
        : (current as SectionId);

  return (
    <div className="shell">
      <button
        type="button"
        className="pular"
        onClick={() => main.current?.focus()}
      >
        Pular para o conteúdo
      </button>

      <SideMenu current={menuCurrent} />

      <main ref={main} tabIndex={-1}>
        <h1 ref={heading} tabIndex={-1}>
          {title}
        </h1>

        {children}
      </main>
    </div>
  );
}
