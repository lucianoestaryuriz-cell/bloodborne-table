import type { ReactNode } from 'react';

export function Panel({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="painel">
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
