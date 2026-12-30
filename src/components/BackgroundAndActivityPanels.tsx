import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import type { CodingActivityPayload, HeatmapDay } from '../types/portfolio';
import { formatDate, formatDateRange } from '../utils/formatters';

export type ActivitySource = 'github' | 'leetcode';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const INSET_SCALES = [0, 0.42, 0.62, 0.8, 0.96];

interface WeekCol {
  days: Array<HeatmapDay | null>;
  monthLabel: string | null;
}

function buildWeekColumns(days: HeatmapDay[]): WeekCol[] {
  if (days.length === 0) return [];
  const firstDate = new Date(`${days[0].date}T00:00:00Z`);
  const lead = firstDate.getUTCDay();
  const padded: Array<HeatmapDay | null> = [...Array.from({ length: lead }, () => null), ...days];

  const cols: WeekCol[] = [];
  let prevMonth = -1;

  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7);
    while (slice.length < 7) slice.push(null);
    const real = slice.find((d): d is HeatmapDay => d !== null);
    let monthLabel: string | null = null;
    if (real) {
      const m = Number(real.date.slice(5, 7)) - 1;
      if (m !== prevMonth) {
        monthLabel = MONTHS[m] ?? null;
        prevMonth = m;
      }
    }
    cols.push({ days: slice, monthLabel });
  }
  // Drop crowded month labels within 3 columns of the next label (e.g. partial Dec before Jan)
  for (let i = 0; i < cols.length; i += 1) {
    if (!cols[i].monthLabel) continue;
    for (let j = i + 1; j <= Math.min(cols.length - 1, i + 2); j += 1) {
      if (cols[j].monthLabel) {
        cols[i].monthLabel = null;
        break;
      }
    }
  }
  return cols;
}

export function BackgroundPanel({
  onOpenBackground,
}: {
  onOpenBackground: (triggerEl?: HTMLElement | null) => void;
}) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onOpenBackground(event.currentTarget);
  };

  return (
    <section id="background" className="panel panel-white" aria-labelledby="background-heading">
      <h2 id="background-heading" className="panel-label">
        Background
      </h2>

      <div className="background-body">
        <p className="background-p">
          I’m a software developer based in Bangalore. I work on backend engineering, distributed
          systems and open source. I previously worked as a full-stack development intern at{' '}
          <strong>Glowish Technologies</strong>.
        </p>
        <p className="background-p">
          I’m currently pursuing my MCA at <strong>PES University</strong>.
        </p>
        <p className="background-p">
          In hackathons, I led teams at <strong>MachZero</strong>, <strong>ZEROHOUR</strong> and{' '}
          <strong>Yugaantar</strong>, securing <strong>two second-place finishes</strong> and a{' '}
          <strong>top-eight finish among 130 teams</strong> in a national-level hackathon.
        </p>
      </div>

      <div className="action-row">
        <a href="/background" className="poster-btn poster-btn-solid-dark" onClick={handleClick}>
          View background
        </a>
      </div>
    </section>
  );
}

export function ActivityPanel({
  activity,
  source,
  onSelectSource,
}: {
  activity: CodingActivityPayload;
  source: ActivitySource;
  onSelectSource: (next: ActivitySource) => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeDay, setActiveDay] = useState<HeatmapDay | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      el.dataset.revealed = 'true';
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.revealed = 'true';
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const isGitHub = source === 'github';
  const activeDataset = isGitHub ? activity.github : activity.leetcode;
  const weeks = useMemo(() => buildWeekColumns(activeDataset.days), [activeDataset.days]);

  useEffect(() => {
    setActiveDay(null);
    const scroller = scrollRef.current;
    if (scroller && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = scroller.scrollWidth;
    }
  }, [source, weeks.length]);

  const cell = 14;
  const gap = 3;
  const step = cell + gap;
  const topPad = 24;
  const svgW = Math.max(1, weeks.length * step);
  const svgH = topPad + 7 * step;

  const unitSingular = isGitHub ? 'contribution' : 'submission';
  const unitPlural = isGitHub ? 'contributions' : 'submissions';

  const describeDay = (day: HeatmapDay) => {
    const label = day.count === 1 ? unitSingular : unitPlural;
    return day.count === 0
      ? `No ${unitPlural} on ${formatDate(day.date)}`
      : `${day.count} ${label} on ${formatDate(day.date)}`;
  };

  const primaryCount = isGitHub
    ? activity.github.totalContributions
    : activity.leetcode.totalSubmissionsInWindow;

  const metaLine = isGitHub
    ? `${formatDateRange(activity.github.startDate, activity.github.endDate)} · ${activity.github.activeDays} active days (commits, issues and reviews; separate from authored PR totals)`
    : `${formatDateRange(activity.leetcode.startDate, activity.leetcode.endDate)} · ${activity.leetcode.activeDays} active days · ${activity.leetcode.solved.total} solved all-time (${activity.leetcode.solved.easy} Easy, ${activity.leetcode.solved.medium} Medium, ${activity.leetcode.solved.hard} Hard)`;

  return (
    <section
      id="activity"
      ref={sectionRef}
      className="panel panel-black activity-panel"
      aria-labelledby="activity-heading"
    >
      <div className="activity-top-bar">
        <h2 id="activity-heading" className="sr-only">
          Coding activity
        </h2>
        <button
          type="button"
          className="activity-switch"
          aria-pressed={source === 'github'}
          onClick={() => onSelectSource('github')}
        >
          GitHub
        </button>
        <span aria-hidden="true" style={{ color: '#555' }}>
          /
        </span>
        <button
          type="button"
          className="activity-switch"
          aria-pressed={source === 'leetcode'}
          onClick={() => onSelectSource('leetcode')}
        >
          LeetCode
        </button>
      </div>

      <div className="activity-center">
        {!activeDataset.available ? (
          <p className="poster-sentence">
            Calendar data is currently unavailable. View live activity directly on{' '}
            {isGitHub ? 'GitHub' : 'LeetCode'}.
          </p>
        ) : (
          <>
            <div className="activity-metric-wrap">
              <p className="activity-metric">
                <span className="activity-metric-num">{primaryCount.toLocaleString()}</span>{' '}
                <span className="activity-metric-unit">{unitPlural}</span>
              </p>
              <p className="activity-meta">{metaLine}</p>
            </div>

            <div
              ref={scrollRef}
              className="activity-scroll"
              tabIndex={0}
              aria-label={`${isGitHub ? 'GitHub contributions' : 'LeetCode submissions'} calendar heatmap for ${formatDateRange(activeDataset.startDate, activeDataset.endDate)}`}
            >
              <svg
                className="activity-svg"
                viewBox={`0 0 ${svgW} ${svgH}`}
                role="img"
                aria-label={`${primaryCount} ${unitPlural} from ${formatDateRange(activeDataset.startDate, activeDataset.endDate)}`}
              >
                {weeks.map((week, wIdx) => (
                  <g
                    key={`w-${source}-${wIdx}`}
                    className="activity-week-col"
                    style={{ '--week-delay': `${Math.min(640, wIdx * 12)}ms` } as CSSProperties}
                  >
                    {week.monthLabel && (
                      <text x={wIdx * step} y={14} fontSize="11" fill="#A3A3A3">
                        {week.monthLabel}
                      </text>
                    )}

                    {week.days.map((day, dIdx) => {
                      if (!day) return null;
                      const x = wIdx * step;
                      const y = topPad + dIdx * step;
                      const scale = INSET_SCALES[day.level] ?? 0;
                      const insetSize = scale > 0 ? Math.max(4, Math.round(cell * scale)) : 0;
                      const insetOffset = (cell - insetSize) / 2;
                      const desc = describeDay(day);

                      return (
                        <g
                          key={day.date}
                          className="activity-day-hit"
                          onMouseEnter={() => setActiveDay(day)}
                          onClick={() => setActiveDay(day)}
                        >
                          <title>{desc}</title>
                          <rect
                            className="activity-cell-bg"
                            x={x}
                            y={y}
                            width={cell}
                            height={cell}
                            fill="#1C1C1C"
                          />
                          {insetSize > 0 && (
                            <rect
                              x={x + insetOffset}
                              y={y + insetOffset}
                              width={insetSize}
                              height={insetSize}
                              fill="#FF4D12"
                            />
                          )}
                        </g>
                      );
                    })}
                  </g>
                ))}
              </svg>
            </div>

            <div className="activity-footer-bar">
              <span aria-live="polite">
                {activeDay ? describeDay(activeDay) : 'Hover or tap any day to read its exact count.'}
              </span>
              <span className="activity-legend" aria-label="Activity intensity from less to more">
                <span>Less</span>
                {[0, 5, 8, 11, 13].map((px, i) => (
                  <span key={i} className="activity-legend-cell" aria-hidden="true">
                    {px > 0 && (
                      <span
                        className="activity-legend-inset"
                        style={{ width: `${px}px`, height: `${px}px` }}
                      />
                    )}
                  </span>
                ))}
                <span>More</span>
              </span>
            </div>
          </>
        )}
      </div>

      <div className="action-row">
        <a
          href={activeDataset.profileUrl}
          className="poster-btn poster-btn-solid-light"
          target="_blank"
          rel="noopener noreferrer"
        >
          {isGitHub ? 'See my GitHub' : 'See my LeetCode'}
        </a>
      </div>
    </section>
  );
}
