import { useMemo, useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import StatusBadge from '@/components/shared/StatusBadge'
import { RepoIcon } from '@/components/shared/BrandMarks'
import {
  FEATURED_OPEN_SOURCE,
  OPEN_SOURCE_ACTIVE,
  OPEN_SOURCE_ARCHIVE,
  OPEN_SOURCE_COLLABORATIONS,
  SITE,
  SNAPSHOT_DATE,
} from '@/lib/portfolioData'

/* Pull requests ONLY — featured #11126 is kept strictly separate (never double-counted) */
const OTHER_PULL_REQUESTS = [
  ...OPEN_SOURCE_ACTIVE,
  ...OPEN_SOURCE_COLLABORATIONS,
  ...OPEN_SOURCE_ARCHIVE.filter((item) => item.status === 'Closed without merge').map((item) => {
    const [repo, prLabel] = item.label.split(' #')
    return {
      id: item.id,
      repo,
      prLabel: `#${prLabel}`,
      url: item.url,
      status: item.status,
      summary: item.summary,
    }
  }),
]

/* Issue reproductions & feature proposals kept strictly separate from PR counts */
const ISSUE_RECORDS = OPEN_SOURCE_ARCHIVE.filter(
  (item) => item.status === 'Reproduction' || item.status === 'Proposal only',
)

const PR_FILTERS = [
  { key: 'All', match: () => true },
  { key: 'Merged', match: (item) => item.status === 'Merged' },
  { key: 'Open', match: (item) => item.status === 'Open' },
  { key: 'Draft', match: (item) => item.status === 'Draft' },
  { key: 'Closed', match: (item) => item.status === 'Closed without merge' },
]

function ContextProviderDiagram() {
  return (
    <div
      aria-label="Before and after React context placement in React Spectrum"
      className="grid gap-3 md:grid-cols-2"
    >
      <div className="overflow-hidden rounded-[10px] border border-[var(--status-closed-border)] bg-[var(--surface-secondary)]">
        <p className="border-b border-[var(--status-closed-border)] px-3 py-1.5 font-mono text-[12px] font-medium text-[var(--status-closed-fg)]">
          Before · broken label context
        </p>
        <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-5 text-[var(--ink)]">
          {`<Label />            // unlinked\n<Provider>\n  <CustomInput />\n</Provider>`}
        </pre>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[var(--status-merged-border)] bg-[var(--surface-secondary)]">
        <p className="border-b border-[var(--status-merged-border)] px-3 py-1.5 font-mono text-[12px] font-medium text-[var(--status-merged-fg)]">
          After · provider wraps root
        </p>
        <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-5 text-[var(--ink)]">
          {`<Provider>\n  <Label />          // linked\n  <CustomInput />\n</Provider>`}
        </pre>
      </div>
    </div>
  )
}

export default function OpenSource() {
  const [filter, setFilter] = useState('All')
  const [showAll, setShowAll] = useState(false)
  const featured = FEATURED_OPEN_SOURCE

  const counts = useMemo(
    () =>
      Object.fromEntries(
        PR_FILTERS.map((f) => [f.key, OTHER_PULL_REQUESTS.filter(f.match).length]),
      ),
    [],
  )

  const activeFilter = PR_FILTERS.find((f) => f.key === filter) || PR_FILTERS[0]
  const filtered = useMemo(
    () => OTHER_PULL_REQUESTS.filter(activeFilter.match),
    [activeFilter],
  )
  const visible = showAll ? filtered : filtered.slice(0, 4)

  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--page)]"
    >
      <div id="contributions" className="section-wrap scroll-mt-[68px]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="open-source-heading" className="section-heading">
            Open source
          </h2>
          <span className="font-mono text-[12px] text-[var(--muted-ink)]">
            Status as of {SNAPSHOT_DATE}
          </span>
        </div>

        {/* Featured merged contribution (strictly separate from list below) */}
        <article className="editorial-card mt-6 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--divider)] bg-[var(--surface-secondary)]">
                <RepoIcon repo={featured.repo} className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[12px] text-[var(--muted-ink)]">
                  Featured pull request · {featured.repo} {featured.prLabel}
                </p>
                <h3 className="mt-0.5 font-heading text-[24px] font-semibold leading-tight text-[var(--ink)] md:text-[26px]">
                  {featured.title}
                </h3>
              </div>
            </div>
            <StatusBadge status={featured.status} />
          </div>

          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.6] text-[var(--secondary)]">
            {featured.problem} {featured.solution}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
            <a
              href={featured.prUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 font-medium text-[var(--link)] underline decoration-[var(--link)]/55 underline-offset-4 hover:text-[var(--link-hover)]"
            >
              Read PR {featured.prLabel}
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={featured.issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1 text-[var(--secondary)] hover:text-[var(--ink)]"
            >
              Issue {featured.issueLabel}
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <span className="font-mono text-[12px] text-[var(--muted-ink)]">
              {featured.stack.join(' · ')}
            </span>
          </div>

          <details className="mt-3 border-t border-[var(--divider)] pt-3">
            <summary className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]">
              <span>Before / after context diagram</span>
              <ChevronDown
                aria-hidden="true"
                className="details-chevron h-4 w-4 transition-transform duration-200"
              />
            </summary>
            <div className="mt-3">
              <ContextProviderDiagram />
            </div>
          </details>
        </article>

        {/* Other authored pull requests (accurate non-overlapping counts) */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pb-3">
          <h3 className="font-sans text-[14px] font-medium text-[var(--ink)]">
            Other pull requests{' '}
            <span className="font-mono text-[12px] font-normal tabular-nums text-[var(--muted-ink)]">
              (excluding featured #11126)
            </span>
          </h3>

          <div
            role="group"
            aria-label="Filter pull requests by status"
            className="flex flex-wrap gap-1.5"
          >
            {PR_FILTERS.map(({ key }) => {
              const active = filter === key
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setFilter(key)
                    setShowAll(false)
                  }}
                  className={`tactile inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-sans text-[13px] font-medium ${
                    active
                      ? 'border-[var(--action)] bg-[var(--action)] text-[var(--action-ink)]'
                      : 'border-[var(--divider)] bg-[var(--surface-primary)] text-[var(--secondary)] hover:border-[var(--control-border)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{key}</span>
                  <span className="font-mono text-[12px] tabular-nums">{counts[key]}</span>
                </button>
              )
            })}
          </div>
        </div>

        <ul className="divide-y divide-[var(--divider)] rounded-[14px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4 md:px-5">
          {visible.map((item, idx) => (
            <li
              key={item.id}
              className={`grid gap-2 py-3.5 transition-colors hover:bg-[var(--surface-secondary)]/50 md:grid-cols-[17.5rem_1fr_auto] md:items-center md:gap-5 ${
                !showAll && idx === 3 ? 'hidden sm:grid' : ''
              }`}
            >
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-w-0 items-center gap-2.5 whitespace-nowrap font-sans text-[14px] font-medium text-[var(--ink)] hover:text-[var(--link)]"
              >
                <RepoIcon repo={item.repo} className="h-4 w-4" />
                <span>{item.repo}</span>
                <span className="shrink-0 font-mono text-[12px] text-[var(--muted-ink)]">
                  {item.prLabel}
                </span>
              </a>

              <div className="min-w-0">
                <p className="text-[14px] leading-6 text-[var(--secondary)]">{item.summary}</p>
                {item.localEvidence && (
                  <details className="mt-1">
                    <summary className="inline-flex cursor-pointer items-center gap-1 font-mono text-[12px] text-[var(--muted-ink)] hover:text-[var(--ink)]">
                      <span>Local test notes</span>
                      <ChevronDown
                        aria-hidden="true"
                        className="details-chevron h-3.5 w-3.5 transition-transform duration-200"
                      />
                    </summary>
                    <p className="mt-1 border-l-2 border-[var(--divider)] pl-3 text-[13px] leading-5 text-[var(--secondary)]">
                      {item.localEvidence}
                    </p>
                  </details>
                )}
              </div>

              <div className="md:justify-self-end">
                <StatusBadge status={item.status} />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {filtered.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                aria-expanded={showAll}
                className={`tactile inline-flex min-h-10 items-center rounded-[8px] border border-[var(--divider)] bg-[var(--surface-primary)] px-3.5 py-1.5 font-sans text-[13px] font-medium text-[var(--ink)] hover:border-[var(--control-border)] hover:bg-[var(--surface-secondary)] ${
                  filtered.length === 4 ? 'sm:hidden' : ''
                }`}
              >
                {showAll ? 'Show fewer' : `Show all ${filtered.length} PRs`}
              </button>
            )}

            <details>
              <summary className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-sans text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]">
                <span>Issue reproductions &amp; proposals ({ISSUE_RECORDS.length})</span>
                <ChevronDown
                  aria-hidden="true"
                  className="details-chevron h-4 w-4 transition-transform duration-200"
                />
              </summary>
              <ul className="mt-2 divide-y divide-[var(--divider)] rounded-[10px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4">
                {ISSUE_RECORDS.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-1.5 py-3 md:grid-cols-[14rem_1fr_auto] md:items-center md:gap-4"
                  >
                    <div className="flex flex-col gap-0.5">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 font-sans text-[13px] font-medium text-[var(--link)] hover:underline"
                      >
                        <RepoIcon repo={item.label} className="h-4 w-4" />
                        <span>{item.label}</span>
                      </a>
                      {item.secondaryUrl && (
                        <a
                          href={item.secondaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pl-6 font-mono text-[12px] text-[var(--muted-ink)] hover:text-[var(--ink)] hover:underline"
                        >
                          {item.secondaryLabel} ↗
                        </a>
                      )}
                    </div>
                    <p className="text-[13px] leading-5 text-[var(--secondary)]">{item.summary}</p>
                    <div className="md:justify-self-end">
                      <StatusBadge status={item.status} />
                    </div>
                  </li>
                ))}
              </ul>
            </details>
          </div>

          <a
            href={SITE.links.externalComments}
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-[13px] font-medium text-[var(--link)] hover:underline"
          >
            All public issue comments ↗
          </a>
        </div>
      </div>
    </section>
  )
}
