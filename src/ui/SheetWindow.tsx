import { useId, type ReactNode } from 'react';

type Props = { title: string; onClose?: () => void; children: ReactNode };

/** Janela de ficha dentro da página (não modal). Esc fecha quando o foco está nela. */
export function SheetWindow({ title, onClose, children }: Props) {
  const id = useId();
  return (
    <section
      className="janela"
      role="region"
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) onClose?.();
      }}
    >
      <header>
        <h2 id={id}>{title}</h2>
        {onClose && <button type="button" className="botao" onClick={onClose}>Fechar ficha</button>}
      </header>
      <div className="janela-corpo" tabIndex={0}>{children}</div>
    </section>
  );
}
