import { useId, type ReactNode } from 'react';

type Props = { title?: string; level?: 2 | 3 | 4; variant?: 'ornado' | 'simples'; children: ReactNode };

export function Panel({ title, level = 2, variant = 'ornado', children }: Props) {
  const id = useId();
  const Heading = `h${level}` as const;
  return (
    <section className={variant === 'ornado' ? 'painel' : 'painel painel-simples'} aria-labelledby={title ? id : undefined}>
      {title && <Heading id={id}>{title}</Heading>}
      {children}
    </section>
  );
}
