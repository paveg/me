import type { Project } from '../data/types';

export const withRepoDescriptions = (
  projects: Project[],
  descriptions: Record<string, string>,
): Project[] =>
  projects.map((project) => {
    const fromRepo =
      project.repository === undefined ? undefined : descriptions[project.repository];
    return fromRepo === undefined ? project : { ...project, description: fromRepo };
  });
