import { FEATURED_WORK, type SiteCopy } from '../data/site';
import type { Project } from '../data/types';
import type { Locale } from '../entry-server';
import { joinLines } from '../lib/text';
import { Phrased } from './Phrased';

const isFeatured = (project: Project) =>
  (FEATURED_WORK as readonly string[]).includes(project.name);

const linkOf = (project: Project) => project.url ?? project.repository;

export const Work = ({
  projects,
  copy,
  locale,
}: {
  projects: Project[];
  copy: SiteCopy;
  locale: Locale;
}) => {
  const featured = FEATURED_WORK.flatMap((name) => projects.filter((p) => p.name === name));
  const rest = projects.filter((p) => !isFeatured(p) && linkOf(p) !== undefined);
  return (
    <section id="work" aria-labelledby="work-heading">
      <h2 id="work-heading">Work</h2>
      <ul className="featured">
        {featured.map((project) => (
          <li key={project.name}>
            <p className="kind">
              {project.type === 'oss' ? copy.ui.workOss : copy.ui.workPersonal}
            </p>
            <h3>{project.name}</h3>
            <p>
              <Phrased text={joinLines(project.description, locale)} />
            </p>
            <p className="project-links">
              {project.url && <a href={project.url}>{copy.ui.linkSite}</a>}
              {project.repository && <a href={project.repository}>GitHub</a>}
            </p>
          </li>
        ))}
      </ul>
      <p className="more-work">
        {copy.ui.workMore}
        {rest.map((project, index) => (
          <span key={project.name}>
            {index > 0 && copy.ui.listSeparator}
            <a href={linkOf(project)}>{project.name}</a>
          </span>
        ))}
      </p>
    </section>
  );
};
