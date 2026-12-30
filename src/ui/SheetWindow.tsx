
import { useId, useRef, type ReactNode } from 'react';

type Props = {
  title: string;
  onClose?: () => void;
  children: ReactNode;
  fullScreen?: boolean;
};

/** Janela de ficha dentro da página ou em tela cheia. */
export function SheetWindow({
  title,
  onClose,
  children,
  fullScreen = false,
}: Props) {
  const id = useId();
  const body = useRef<HTMLDivElement>(null);

  return (
    <section
      className={`janela${fullScreen ? ' janela-tela-cheia' : ''}`}
      role="region"
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (
          e.key !== 'Escape' ||
          e.defaultPrevented ||
          e.repeat ||
          e.nativeEvent.isComposing
        ) {
          return;
        }

        e.preventDefault();

        if ((e.target as Element).matches('input, select, textarea')) {
          body.current?.focus();
        } else {
          onClose?.();
        }
      }}
    >
      <header>
        <h2 id={id}>{title}</h2>

        {onClose && (
          <button
            type="button"
            className="botao"
            onClick={onClose}
          >
            Fechar ficha
          </button>
        )}
      </header>

      <div ref={body} className="janela-corpo" tabIndex={0}>
        {children}
      </div>
    </section>
  );
}
