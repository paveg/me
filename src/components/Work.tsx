import { contributions } from '../data/contributions';
import { FEATURED_WORK, type SiteCopy } from '../data/site';
import type { Project } from '../data/types';
import type { Locale } from '../entry-server';
import { firstSentence, joinLines } from '../lib/text';
import { Icon } from './Icon';
import { Phrased } from './Phrased';

const isFeatured = (project: Project) =>
  (FEATURED_WORK as readonly string[]).includes(project.name);

const kindOf = (project: Project, copy: SiteCopy) =>
  project.type === 'oss' ? copy.ui.workOss : copy.ui.workPersonal;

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
            <h3>
              <a href={linkOf(project)}>{project.name}</a>
              {project.url && project.repository && (
                <a
                  className="icon-link"
                  href={project.repository}
                  aria-label={`${project.name} GitHub`}
                >
                  <Icon name="github" />
                </a>
              )}
              <span className="kind">{kindOf(project, copy)}</span>
            </h3>
            <p>
              <Phrased text={firstSentence(joinLines(project.description, locale))} />
            </p>
          </li>
        ))}
      </ul>
      <h3 className="shelf-heading">{copy.ui.workMore}</h3>
      <ul className="shelf">
        {rest.map((project) => (
          <li key={project.name}>
            <a className="shelf-name" href={linkOf(project)}>
              {project.name}
            </a>
            <span className="kind">{kindOf(project, copy)}</span>
            <p>
              <Phrased text={firstSentence(joinLines(project.description, locale))} />
            </p>
          </li>
        ))}
      </ul>
      <h3 className="shelf-heading">{copy.ui.workContributions}</h3>
      <ul className="contributions">
        {contributions.map(({ repo, number, summary }) => (
          <li key={`${repo}#${number}`}>
            <a href={`https://github.com/${repo}/pull/${number}`}>{`${repo}#${number}`}</a>
            <p>
              <Phrased text={summary[locale]} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
};
