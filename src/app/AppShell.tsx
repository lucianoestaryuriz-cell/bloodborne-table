
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SideMenu } from './SideMenu';
import { sections, type SectionId } from './sections';
import type { AppRoute } from './useHashRoute';
import { supabase } from '../infrastructure/supabase/client';

export function AppShell({
  current,
  children,
}: {
  current: AppRoute;
  children: ReactNode;
}) {
  const main = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const [saindo, setSaindo] = useState(false);
  const [erroLogout, setErroLogout] = useState('');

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

  async function handleLogout() {
    setSaindo(true);
    setErroLogout('');

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Erro ao sair da conta:', error);
      setErroLogout('Não foi possível sair da conta. Tente novamente.');
      setSaindo(false);
    }
  }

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

        <div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={saindo}
          >
            {saindo ? 'Saindo...' : 'Sair da conta'}
          </button>

          {erroLogout && (
            <p role="alert" className="erro">
              {erroLogout}
            </p>
          )}
        </div>

        {children}
      </main>
    </div>
  );
}
