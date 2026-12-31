import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { FEATURED_ADOBE_PR } from '../data/portfolioContent';
import type { PullRequestItem, PullRequestPayload } from '../types/portfolio';
import { formatDate } from '../utils/formatters';
import { attachScrollTimelineFallback } from '../utils/scrollTimeline';

interface OpenSourceCombinedPanelProps {
  payload: PullRequestPayload;
  onOpenDetail: (route: string, triggerEl?: HTMLElement | null) => void;
}

export function OpenSourceCombinedPanel({
  payload,
  onOpenDetail,
}: OpenSourceCombinedPanelProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const squareRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [cols, setCols] = useState(22);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const mergedPrs = useMemo(
    () => payload.items.filter((pr) => pr.status === 'merged'),
    [payload.items]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncCols = () => {
      const total = mergedPrs.length || 22;
      if (window.innerWidth <= 767) {
        setCols(Math.min(11, Math.max(7, Math.ceil(total / 2))));
      } else {
        // Keep desktop PR floor to one clean full-width row (or max 22 per row) so Adobe React Spectrum stays full-size
        setCols(Math.min(22, Math.max(14, total)));
      }
    };
    syncCols();
    window.addEventListener('resize', syncCols);
    return () => window.removeEventListener('resize', syncCols);
  }, [mergedPrs.length]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;
    const cleanupFallback = attachScrollTimelineFallback([el]);

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      el.dataset.revealed = 'true';
      return cleanupFallback;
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
    return () => {
      observer.disconnect();
      cleanupFallback();
    };
  }, []);

  // Build rows bottom-up: full rows at bottom, partial top row centred
  const rows = useMemo(() => {
    const total = mergedPrs.length;
    if (total === 0) return [];
    const remainder = total % cols;
    const built: Array<{ items: Array<{ pr: PullRequestItem; index: number }>; partial: boolean }> =
      [];

    let cursor = 0;
    if (remainder > 0) {
      built.push({
        items: mergedPrs.slice(0, remainder).map((pr, i) => ({ pr, index: cursor + i })),
        partial: true,
      });
      cursor += remainder;
    }
    while (cursor < total) {
      const slice = mergedPrs.slice(cursor, cursor + cols);
      built.push({
        items: slice.map((pr, i) => ({ pr, index: cursor + i })),
        partial: false,
      });
      cursor += slice.length;
    }
    return built;
  }, [mergedPrs, cols]);

  const focusedPr = hoveredIndex !== null ? mergedPrs[hoveredIndex] ?? null : null;
  const totalMerged = payload.complete && payload.counts ? payload.counts.merged : null;
  const mergedRepoCount = useMemo(
    () => new Set(mergedPrs.map((pr) => pr.repo.toLowerCase())).size,
    [mergedPrs]
  );
  const mergedScope = mergedRepoCount > 1 ? ` across ${mergedRepoCount} repositories` : '';

  const handleInternalClick = (event: MouseEvent<HTMLAnchorElement>, route: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onOpenDetail(route, event.currentTarget);
  };

  const handleGridKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (event.key === 'ArrowRight') next = Math.min(mergedPrs.length - 1, idx + 1);
    else if (event.key === 'ArrowLeft') next = Math.max(0, idx - 1);
    else if (event.key === 'ArrowDown') next = Math.min(mergedPrs.length - 1, idx + cols);
    else if (event.key === 'ArrowUp') next = Math.max(0, idx - cols);
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = mergedPrs.length - 1;
    else return;

    event.preventDefault();
    setActiveIndex(next);
    setHoveredIndex(next);
    squareRefs.current[next]?.focus();
  };

  return (
    <section
      id="open-source"
      ref={sectionRef}
      className="panel panel-black poster-panel os-combined-panel"
      aria-labelledby="open-source-poster-title"
    >
      <p className="panel-label">Open source</p>

      <div className="poster-center os-combined-center">
        <a
          href="/open-source"
          className="poster-title-link"
          onClick={(e) => handleInternalClick(e, '/open-source')}
          aria-label="Adobe React Spectrum — read open source contribution details"
        >
          <h2 id="open-source-poster-title" className="poster-title poster-title-twoline">
            <span>{FEATURED_ADOBE_PR.posterLine1}</span>
            <br />
            <span>{FEATURED_ADOBE_PR.posterLine2}</span>
          </h2>
        </a>

        <p className="poster-sentence">{FEATURED_ADOBE_PR.posterSentence}</p>

        {totalMerged !== null && (
          <p className="os-merged-stat">
            <span className="os-merged-count">{totalMerged}</span> merged pull requests total
            {mergedScope}
          </p>
        )}

        <div className="action-row">
          <a
            href={FEATURED_ADOBE_PR.url}
            className="poster-btn poster-btn-solid-light"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read merged PR #{FEATURED_ADOBE_PR.number}
          </a>
          <a
            href="/prs?status=merged"
            className="poster-btn poster-btn-outline-light"
            onClick={(e) => handleInternalClick(e, '/prs?status=merged')}
          >
            View pull requests
          </a>
        </div>
      </div>

      <div className="os-pr-dock">
        <p className="os-pr-readout" aria-live="polite">
          {focusedPr ? (
            <>
              <span className="mono">
                {focusedPr.repo} #{focusedPr.number}
              </span>{' '}
              — {focusedPr.title} ({formatDate(focusedPr.mergedAt ?? focusedPr.createdAt)})
            </>
          ) : totalMerged !== null ? (
            <span className="os-pr-readout-muted">
              {totalMerged} merged pull requests total{mergedScope} — hover, tap or use arrow keys
              to inspect each square
            </span>
          ) : (
            <span className="os-pr-readout-muted">
              Live pull request counts are temporarily unavailable; use the links above.
            </span>
          )}
        </p>

        {payload.complete && mergedPrs.length > 0 && (
          <div
            className="os-pr-floor"
            role="grid"
            aria-label={`${mergedPrs.length} merged pull request squares`}
            style={{ '--pr-cols': cols } as CSSProperties}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {rows.map((row, rowIdx) => {
              const rowFromBottom = rows.length - 1 - rowIdx;
              return (
                <div
                  key={rowIdx}
                  role="row"
                  className={row.partial ? 'os-pr-row-partial' : 'os-pr-row'}
                >
                  {row.items.map(({ pr, index }, colIdx) => {
                    const isActive = hoveredIndex === index;
                    const delayMs = Math.min(720, rowFromBottom * 120 + colIdx * 20);
                    return (
                      <button
                        key={`${pr.repo}#${pr.number}`}
                        ref={(node) => {
                          squareRefs.current[index] = node;
                        }}
                        type="button"
                        role="gridcell"
                        tabIndex={activeIndex === index ? 0 : -1}
                        className="os-pr-square"
                        data-active={isActive}
                        style={{ '--drop-delay': `${delayMs}ms` } as CSSProperties}
                        aria-label={`${pr.repo} #${pr.number}: ${pr.title}`}
                        onMouseEnter={() => {
                          setActiveIndex(index);
                          setHoveredIndex(index);
                        }}
                        onFocus={() => {
                          setActiveIndex(index);
                          setHoveredIndex(index);
                        }}
                        onKeyDown={(e) => handleGridKeyDown(e, index)}
                        onClick={() => {
                          setActiveIndex(index);
                          setHoveredIndex(index);
                        }}
                        onDoubleClick={() => {
                          window.open(pr.url, '_blank', 'noopener,noreferrer');
                        }}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
