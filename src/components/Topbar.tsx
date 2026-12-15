import { SECTION_IDS, type SiteCopy } from '../data/site';

const sectionLabel = (id: (typeof SECTION_IDS)[number], copy: SiteCopy): string =>
  ({
    career: copy.ui.traceHeading,
    offers: copy.ui.offersHeading,
    work: 'Work',
    writing: 'Writing',
    contact: 'Contact',
  })[id];

export const Topbar = ({ copy }: { copy: SiteCopy }) => {
  return (
    <header className="topbar">
      <nav className="sections" aria-label={copy.ui.sectionsNav}>
        {SECTION_IDS.map((id) => (
          <a key={id} href={`#${id}`}>
            {sectionLabel(id, copy)}
          </a>
        ))}
      </nav>
    </header>
  );
};
