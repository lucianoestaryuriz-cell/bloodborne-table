
import { sections, type SectionId } from './sections';
import { useCampaign } from './CampaignContext';

export function SideMenu({
  current,
}: {
  current: SectionId | 'demo';
}) {
  const { hasMasterAccess, loading, campaignId } = useCampaign();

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
        {visibleSections.map((s) => {
          const isActive = current === s.id;

          return (
            <li key={s.id}>
              <a
                href={
                  s.id === 'inventario'
                    ? `#/inventario/${campaignId}`
                    : `#/${s.id}`
                }
                aria-current={isActive ? 'page' : undefined}
              >
                {s.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
