import type { Locale } from '../entry-server';
import jaProfile from './profile.ja.yml';
import enProfile from './profile.en.yml';
import { withRepoDescriptions } from '../lib/repo';
import { siteCopy, type SiteCopy } from './site';
import type { PortfolioData } from './types';

const profiles: Record<Locale, PortfolioData> = {
  ja: jaProfile as PortfolioData,
  en: enProfile as PortfolioData,
};

export const getContent = (locale: Locale): { profile: PortfolioData; copy: SiteCopy } => {
  const profile = profiles[locale];
  const projects = profile.projects.filter((p) => p.name !== 'Attain');
  return {
    profile: {
      ...profile,
      projects: locale === 'en' ? withRepoDescriptions(projects, __REPO_DESCRIPTIONS__) : projects,
    },
    copy: siteCopy[locale],
  };
};
