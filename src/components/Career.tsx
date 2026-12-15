import type { SiteCopy } from '../data/site';
import type { PortfolioData } from '../data/types';
import { buildTraceRows, formatPeriod, type TraceRow } from '../lib/trace';
import { Phrased } from './Phrased';

const KIND_ORDER: Record<TraceRow['kind'], number> = { child: 0, other: 0, parent: 1 };

export const newestFirst = (rows: TraceRow[]): TraceRow[] =>
  [...rows].sort(
    (a, b) => b.start.localeCompare(a.start) || KIND_ORDER[a.kind] - KIND_ORDER[b.kind],
  );

export const Career = ({ profile, copy }: { profile: PortfolioData; copy: SiteCopy }) => {
  const rows = newestFirst(buildTraceRows(profile, copy.traceLabels, __BUILD_MONTH__));
  return (
    <section id="career" className="career" aria-labelledby="career-heading">
      <h2 id="career-heading">{copy.ui.traceHeading}</h2>
      <ol className="timeline">
        {rows.map((row) => (
          <li key={row.key} className={row.isOpen ? 'now' : undefined}>
            <details open={row.isOpen}>
              <summary>
                <span className="when">{formatPeriod(row.start, row.end, copy.ui.present)}</span>
                <h3>
                  {row.label}
                  <span className="sub">
                    <Phrased text={row.sub} />
                  </span>
                </h3>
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
          </li>
        ))}
      </ol>
    </section>
  );
};
