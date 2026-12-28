import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type Tab = { id: string; label: string; content: ReactNode };

export function Tabs({ label, tabs }: { label: string; tabs: Tab[] }) {
  const base = useId();
  const [selected, setSelected] = useState(tabs[0]?.id);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const active = tabs.some((t) => t.id === selected) ? selected : tabs[0]?.id;

  function onKeyDown(e: KeyboardEvent, i: number) {
    const last = tabs.length - 1;
    const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(tabs[next].id);
    buttons.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label={label} className="abas">
        {tabs.map((t, i) => (
          <button
            key={t.id} type="button" role="tab" id={`${base}-${t.id}-aba`}
            ref={(el) => { buttons.current[i] = el; }}
            aria-selected={t.id === active} aria-controls={`${base}-${t.id}`}
            tabIndex={t.id === active ? 0 : -1}
            onClick={() => setSelected(t.id)} onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`${base}-${t.id}`} aria-labelledby={`${base}-${t.id}-aba`}
          hidden={t.id !== active} tabIndex={0} className="aba-conteudo">
          {t.content}
        </div>
      ))}
    </div>
  );
}
