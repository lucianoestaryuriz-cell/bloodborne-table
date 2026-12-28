import { useEffect, useRef, type ReactNode } from 'react';
import { SideMenu } from './SideMenu';
import { sections, type SectionId } from './sections';

export function AppShell({ current, children }: { current: SectionId | 'demo'; children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const title = sections.find((s) => s.id === current)?.label ?? 'Componentes (desenvolvimento)';

  useEffect(() => {
    document.title = `${title} | Bloodborne Table`;
  }, [title]);

  return (
    <div className="shell">
      {/* Botão, e não âncora: um #conteudo trocaria a rota. */}
      <button type="button" className="pular" onClick={() => main.current?.focus()}>
        Pular para o conteúdo
      </button>
      <SideMenu current={current} />
      <main ref={main} tabIndex={-1}>
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
