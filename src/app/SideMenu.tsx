
import { sections, type SectionId } from './sections';
import { useCampaign } from './CampaignContext';

export function SideMenu({
  current,
}: {
  current: SectionId | 'demo';
}) {
  const { hasMasterAccess, loading } = useCampaign();

  const visibleSections = sections.filter((section) => {
    if (section.id === 'painel' || section.id === 'mapas') {
      return !loading && hasMasterAccess;
    }

    return true;
  });

  return (
    <nav className="menu" aria-label="Menu principal">
      <p className="marca">
        Bloodborne Table
        <small>Mesa do mestre</small>
      </p>

      <ul>
        {visibleSections.map((s) => (
          <li key={s.id}>
            <a
              href={`#/${s.id}`}
              aria-current={s.id === current ? 'page' : undefined}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
