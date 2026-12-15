import { siteCopy, SECTION_IDS, type SiteCopy } from '../data/site';
import type { Locale } from '../entry-server';
import { pagePath } from '../head';

const sectionLabel = (id: (typeof SECTION_IDS)[number], copy: SiteCopy): string =>
  ({
    career: copy.ui.traceHeading,
    work: 'Work',
    offers: copy.ui.offersHeading,
    contact: 'Contact',
  })[id];

export const Topbar = ({
  name,
  copy,
  locale,
}: {
  name: string;
  copy: SiteCopy;
  locale: Locale;
}) => {
  const other: Locale = locale === 'ja' ? 'en' : 'ja';
  return (
    <header className="topbar">
      <h1 className="topbar-name">
        <a href="#top">{name}</a>
      </h1>
      <nav className="sections" aria-label={copy.ui.sectionsNav}>
        {SECTION_IDS.map((id) => (
          <a key={id} href={`#${id}`}>
            {sectionLabel(id, copy)}
          </a>
        ))}
      </nav>
      <a className="lang" lang={other} hrefLang={other} href={pagePath(other)}>
        {siteCopy[locale].ui.switchLanguage}
      </a>
    </header>
  );
};
