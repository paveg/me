import { FEATURED_WORK, type SiteCopy } from '../data/site';
import type { Project } from '../data/types';
import type { Locale } from '../entry-server';
import { joinLines } from '../lib/text';

const isFeatured = (project: Project) =>
  (FEATURED_WORK as readonly string[]).includes(project.name);

const ProjectLinks = ({ project, copy }: { project: Project; copy: SiteCopy }) => (
  <p className="project-links">
    {project.url && <a href={project.url}>{copy.ui.linkSite}</a>}
    {project.repository && <a href={project.repository}>GitHub</a>}
  </p>
);

const CompactList = ({
  projects,
  copy,
  locale,
}: {
  projects: Project[];
  copy: SiteCopy;
  locale: Locale;
}) => (
  <ul className="work">
    {projects.map((project) => (
      <li key={project.name}>
        <details>
          <summary>
            <h4>{project.name}</h4>
            <span className="stack">{project.techStack.join(' · ')}</span>
          </summary>
          <p>{joinLines(project.description, locale)}</p>
          <ProjectLinks project={project} copy={copy} />
        </details>
      </li>
    ))}
  </ul>
);

const ProjectList = ({
  projects,
  copy,
  locale,
  className,
}: {
  projects: Project[];
  copy: SiteCopy;
  locale: Locale;
  className: string;
}) => (
  <ul className={className}>
    {projects.map((project) => (
      <li key={project.name}>
        <h4>{project.name}</h4>
        <p className="stack">{project.techStack.join(' · ')}</p>
        <p>{joinLines(project.description, locale)}</p>
        <ProjectLinks project={project} copy={copy} />
      </li>
    ))}
  </ul>
);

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
  const rest = projects.filter((p) => !isFeatured(p));
  const groups = [
    { heading: copy.ui.workFeatured, items: featured, className: 'featured' },
    { heading: copy.ui.workOss, items: rest.filter((p) => p.type === 'oss'), className: 'work' },
    {
      heading: copy.ui.workPersonal,
      items: rest.filter((p) => p.type !== 'oss'),
      className: 'work',
    },
  ].filter((group) => group.items.length > 0);
  return (
    <section id="work">
      <h2>Work</h2>
      {groups.map((group) => (
        <div key={group.heading} className="work-group">
          <h3>{group.heading}</h3>
          {group.className === 'featured' ? (
            <ProjectList projects={group.items} copy={copy} locale={locale} className="featured" />
          ) : (
            <CompactList projects={group.items} copy={copy} locale={locale} />
          )}
        </div>
      ))}
    </section>
  );
};
