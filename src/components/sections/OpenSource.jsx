import { useMemo, useState } from 'react'
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react'
import StatusBadge from '@/components/shared/StatusBadge'
import { RepoIcon } from '@/components/shared/BrandMarks'
import DialogModal from '@/components/shared/DialogModal'
import { getGithubPrSearchUrl, useGithubPullRequests } from '@/lib/githubPullRequestStats'
import { FEATURED_OPEN_SOURCE, OPEN_SOURCE_ISSUES, SITE } from '@/lib/portfolioData'

const FEATURED_REPO = 'adobe/react-spectrum'
const FEATURED_NUMBER = 11126

const PR_FILTERS = [
  { key: 'All', match: () => true },
  { key: 'Merged', match: (item) => item.status === 'Merged' },
  { key: 'Open', match: (item) => item.status === 'Open' },
  { key: 'Draft', match: (item) => item.status === 'Draft' },
  { key: 'Closed', match: (item) => item.status === 'Closed without merge' },
  { key: 'My repositories', match: (item) => !item.isExternal },
  { key: 'External repositories', match: (item) => item.isExternal },
]

function formatShortDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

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

function PullRequestRow({ item }) {
  return (
    <li className="grid gap-2 py-3.5 transition-colors hover:bg-[var(--surface-secondary)]/50 md:grid-cols-[14rem_1fr_auto] md:items-center md:gap-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <RepoIcon repo={item.repoFullName || item.displayRepo} className="h-4 w-4" />
        <div className="min-w-0">
          <p className="truncate font-sans text-[14px] font-medium text-[var(--ink)]">
            {item.displayRepo}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 font-mono text-[12px] text-[var(--muted-ink)]">
            <span className="tabular-nums">{item.prLabel}</span>
            <span>·</span>
            <span>{formatShortDate(item.createdAt)}</span>
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex max-w-full items-start gap-1 text-[14px] font-medium leading-6 text-[var(--ink)] hover:text-[var(--link)] hover:underline"
        >
          <span className="break-words">{item.title}</span>
          <ArrowUpRight aria-hidden="true" className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--muted-ink)]" />
        </a>
        <p className="font-mono text-[12px] text-[var(--muted-ink)]">
          {item.isExternal ? 'External repository' : 'Personal repository'}
        </p>
      </div>

      <div className="md:justify-self-end">
        <StatusBadge status={item.status} />
      </div>
    </li>
  )
}

function FilterBar({ filter, onSelect, counts }) {
  return (
    <div
      role="group"
      aria-label="Filter pull requests"
      className="flex flex-wrap gap-1.5"
    >
      {PR_FILTERS.map(({ key }) => {
        const active = filter === key
        return (
          <button
            key={key}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(key)}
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
  )
}

export default function OpenSource() {
  const { result, loading, error, retry } = useGithubPullRequests(SITE.githubUsername)
  const [filter, setFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalFilter, setModalFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const featured = FEATURED_OPEN_SOURCE

  const allFetchedItems = result?.data?.items || []
  const liveFeatured = allFetchedItems.find(
    (item) =>
      item.repoFullName.toLowerCase() === FEATURED_REPO && item.number === FEATURED_NUMBER,
  )

  // Exclude featured #11126 from the list below so it is never duplicated.
  const listItems = useMemo(
    () =>
      allFetchedItems.filter(
        (item) =>
          !(item.repoFullName.toLowerCase() === FEATURED_REPO && item.number === FEATURED_NUMBER),
      ),
    [allFetchedItems],
  )

  const counts = useMemo(
    () =>
      Object.fromEntries(
        PR_FILTERS.map((f) => [f.key, listItems.filter(f.match).length]),
      ),
    [listItems],
  )

  const inlineFiltered = useMemo(() => {
    const active = PR_FILTERS.find((f) => f.key === filter) || PR_FILTERS[0]
    return listItems.filter(active.match)
  }, [listItems, filter])

  const inlineVisible = inlineFiltered.slice(0, 5)

  const modalFiltered = useMemo(() => {
    const active = PR_FILTERS.find((f) => f.key === modalFilter) || PR_FILTERS[0]
    const q = searchQuery.trim().toLowerCase()
    return listItems.filter((item) => {
      if (!active.match(item)) return false
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.displayRepo.toLowerCase().includes(q) ||
        item.repoFullName.toLowerCase().includes(q) ||
        item.prLabel.toLowerCase().includes(q)
      )
    })
  }, [listItems, modalFilter, searchQuery])

  const updatedLabel = result?.fetchedAt
    ? `Updated ${formatShortDate(new Date(result.fetchedAt).toISOString())}`
    : null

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
          {updatedLabel && (
            <span className="font-mono text-[12px] text-[var(--muted-ink)]">
              {updatedLabel}
            </span>
          )}
        </div>

        {/* Featured merged contribution (never duplicated in the PR list below) */}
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
            <StatusBadge status={liveFeatured?.status || featured.status} />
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

        {/* Dynamic public PRs authored by GitHub user (excl. Storybook, Checkstyle & featured #11126) */}
        <div className="mt-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-sans text-[14px] font-medium text-[var(--ink)]">
              All public pull requests{' '}
              <span className="font-mono text-[12px] font-normal text-[var(--muted-ink)]">
                (excl. Storybook, Checkstyle &amp; featured #11126)
              </span>
            </h3>
            {error && result && (
              <span className="font-mono text-[12px] text-[var(--muted-ink)]">
                Showing cached data
              </span>
            )}
          </div>

          <FilterBar filter={filter} onSelect={setFilter} counts={counts} />
        </div>

        <div className="mt-3 rounded-[14px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4 md:px-5">
          {loading && listItems.length === 0 ? (
            <div role="status" aria-live="polite" className="space-y-3 py-5">
              {[0, 1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="h-10 animate-pulse rounded-[8px] bg-[var(--surface-secondary)]"
                />
              ))}
            </div>
          ) : error && listItems.length === 0 ? (
            <div role="status" className="flex flex-col items-center gap-2 py-8 text-center">
              <p className="text-[14px] text-[var(--secondary)]">
                {error}. View the live list directly on GitHub.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 text-[13px] font-medium">
                <button
                  type="button"
                  onClick={retry}
                  className="text-[var(--link)] hover:underline"
                >
                  Retry
                </button>
                <a
                  href={getGithubPrSearchUrl(SITE.githubUsername)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[var(--link)] hover:underline"
                >
                  Open on GitHub
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : inlineVisible.length === 0 ? (
            <p className="py-6 text-center text-[14px] text-[var(--muted-ink)]">
              No pull requests match this filter.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--divider)]">
              {inlineVisible.map((item) => (
                <PullRequestRow key={item.id} item={item} />
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {listItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setModalFilter(filter)
                  setSearchQuery('')
                  setModalOpen(true)
                }}
                className="tactile inline-flex min-h-10 items-center rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] px-4 py-2 font-sans text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-secondary)]"
              >
                View all pull requests ({listItems.length})
              </button>
            )}

            <details>
              <summary className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-sans text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]">
                <span>Issue reproductions &amp; proposals ({OPEN_SOURCE_ISSUES.length})</span>
                <ChevronDown
                  aria-hidden="true"
                  className="details-chevron h-4 w-4 transition-transform duration-200"
                />
              </summary>
              <ul className="mt-2 divide-y divide-[var(--divider)] rounded-[10px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4">
                {OPEN_SOURCE_ISSUES.map((item) => (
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
            href={getGithubPrSearchUrl(SITE.githubUsername)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-[13px] font-medium text-[var(--link)] hover:underline"
          >
            GitHub search ↗
          </a>
        </div>
      </div>

      {/* Searchable, scrollable modal with complete dynamic PR list */}
      <DialogModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Pull requests (${listItems.length})`}
        subtitle={`Excludes Storybook, Checkstyle & featured #11126`}
        wide
      >
        <div className="space-y-4">
          <label className="flex items-center gap-2 rounded-[8px] border border-[var(--control-border)] bg-[var(--page)] px-3 py-2">
            <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by repository, title, or #number…"
              aria-label="Search pull requests"
              className="w-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--muted-ink)] focus:outline-none"
            />
          </label>

          <FilterBar filter={modalFilter} onSelect={setModalFilter} counts={counts} />

          <div className="max-h-[55vh] overflow-y-auto rounded-[10px] border border-[var(--divider)] bg-[var(--page)] px-4">
            {modalFiltered.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-[var(--muted-ink)]">
                No matching pull requests found.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--divider)]">
                {modalFiltered.map((item) => (
                  <PullRequestRow key={item.id} item={item} />
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogModal>
    </section>
  )
}
