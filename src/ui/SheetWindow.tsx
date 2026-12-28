import { useId, useRef, type ReactNode } from 'react';

type Props = { title: string; onClose?: () => void; children: ReactNode };

/** Janela de ficha dentro da página (não modal). Em um campo, o primeiro Esc só tira o foco dele; o seguinte fecha. */
export function SheetWindow({ title, onClose, children }: Props) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  return (
    <section
      className="janela"
      role="region"
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || e.nativeEvent.isComposing) return;
        e.preventDefault(); // impede o navegador de limpar o campo
        if ((e.target as Element).matches('input, select, textarea')) body.current?.focus();
        else onClose?.();
      }}
    >
      <header>
        <h2 id={id}>{title}</h2>
        {onClose && <button type="button" className="botao" onClick={onClose}>Fechar ficha</button>}
      </header>
      <div ref={body} className="janela-corpo" tabIndex={0}>{children}</div>
    </section>
  );
}
