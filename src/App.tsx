import type { Locale } from './entry-server';
import { getContent } from './data';
import { Career } from './components/Career';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { IconSprite } from './components/IconSprite';
import { Offers } from './components/Offers';
import { Topbar } from './components/Topbar';
import { Work } from './components/Work';
import { Writing } from './components/Writing';

export const App = ({ locale }: { locale: Locale }) => {
  const { profile, copy } = getContent(locale);
  return (
    <>
      <IconSprite />
      <Topbar name={profile.profile.name} copy={copy} locale={locale} />
      <main className="page">
        <Hero copy={copy} />
        <div className="body">
          <Career profile={profile} copy={copy} />
          <Work projects={profile.projects} copy={copy} locale={locale} />
          <Offers copy={copy} />
          <Writing copy={copy} />
          <Contact copy={copy} />
          <Footer copy={copy} />
        </div>
      </main>
    </>
  );
};
