import type { SiteCopy } from '../data/site';
import type { Project } from '../data/types';
import type { Locale } from '../entry-server';
import { joinLines } from '../lib/text';

const ProjectList = ({ projects, locale }: { projects: Project[]; locale: Locale }) => (
  <ul className="work">
    {projects.map((project) => (
      <li key={project.name}>
        <a href={project.url ?? project.repository}>{project.name}</a>
        <p className="stack">{project.techStack.join(' · ')}</p>
        <p>{joinLines(project.description, locale)}</p>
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
  const groups = [
    { heading: copy.ui.workOss, items: projects.filter((p) => p.type === 'oss') },
    { heading: copy.ui.workPersonal, items: projects.filter((p) => p.type !== 'oss') },
  ].filter((group) => group.items.length > 0);
  return (
    <section id="work">
      <h2>Work</h2>
      {groups.map((group) => (
        <div key={group.heading} className="work-group">
          <h3>{group.heading}</h3>
          <ProjectList projects={group.items} locale={locale} />
        </div>
      ))}
    </section>
  );
};
