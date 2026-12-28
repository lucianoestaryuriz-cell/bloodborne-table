import { sections, type SectionId } from './sections';

export function SideMenu({ current }: { current: SectionId | 'demo' }) {
  return (
    <nav className="menu" aria-label="Menu principal">
      <p className="marca">Bloodborne Table<small>Mesa do mestre</small></p>
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#/${s.id}`} aria-current={s.id === current ? 'page' : undefined}>{s.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
