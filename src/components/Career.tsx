import type { SiteCopy } from '../data/site';
import type { PortfolioData } from '../data/types';
import { buildTraceRows, formatPeriod, type TraceRow } from '../lib/trace';
import { Phrased } from './Phrased';

export type CompanyGroup = { company: TraceRow; roles: TraceRow[] };

const byStartDesc = (a: TraceRow, b: TraceRow): number => b.start.localeCompare(a.start);

const endOf = (row: TraceRow): string => row.end ?? '9999-12';

export const groupByCompany = (rows: TraceRow[]): CompanyGroup[] => {
  const groups: CompanyGroup[] = [];
  for (const row of rows) {
    const last = groups.at(-1);
    if (row.kind === 'child' && last) last.roles.push(row);
    else groups.push({ company: row, roles: [] });
  }
  return groups
    .map((group) => ({ ...group, roles: [...group.roles].sort(byStartDesc) }))
    .sort((a, b) => endOf(b.company).localeCompare(endOf(a.company)));
};

const Head = ({ row, copy, level }: { row: TraceRow; copy: SiteCopy; level: 'h3' | 'h4' }) => {
  const Heading = level;
  return (
    <>
      <span className="head">
        <Heading>{row.label}</Heading>
        <span className="when">{formatPeriod(row.start, row.end, copy.ui.present)}</span>
      </span>
      <span className="sub">
        <Phrased text={row.sub} />
      </span>
    </>
  );
};

const Entry = ({ row, copy, level }: { row: TraceRow; copy: SiteCopy; level: 'h3' | 'h4' }) => (
  <details open={row.isOpen}>
    <summary>
      <Head row={row} copy={copy} level={level} />
    </summary>
    {row.highlights.length > 0 && (
      <ul className="highlights">
        {row.highlights.map((highlight) => (
          <li key={highlight}>
            <Phrased text={highlight} />
          </li>
        ))}
      </ul>
    )}
  </details>
);

export const Career = ({ profile, copy }: { profile: PortfolioData; copy: SiteCopy }) => {
  const groups = groupByCompany(buildTraceRows(profile, copy.traceLabels, __BUILD_MONTH__));
  return (
    <section id="career" className="career" aria-labelledby="career-heading">
      <h2 id="career-heading">{copy.ui.traceHeading}</h2>
      <ol className="companies">
        {groups.map(({ company, roles }) => (
          <li key={company.key} className="company">
            {roles.length > 0 ? (
              <>
                <div className="company-head">
                  <Head row={company} copy={copy} level="h3" />
                </div>
                <ol className="timeline">
                  {roles.map((row) => (
                    <li key={row.key} className={row.isOpen ? 'now' : undefined}>
                      <Entry row={row} copy={copy} level="h4" />
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <Entry row={company} copy={copy} level="h3" />
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};
