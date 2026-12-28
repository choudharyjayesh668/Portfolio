import { useMemo, useState } from 'react'
import { ArrowUpRight, ChevronDown, RefreshCw, Search } from 'lucide-react'
import StatusBadge from '@/components/shared/StatusBadge'
import { RepoIcon } from '@/components/shared/BrandMarks'
import DialogModal from '@/components/shared/DialogModal'
import { getGithubPrSearchUrl, useGithubPullRequests } from '@/lib/githubPullRequestStats'
import { FEATURED_OPEN_SOURCE, OPEN_SOURCE_ISSUES, SITE } from '@/lib/portfolioData'

const FEATURED_REPO = 'adobe/react-spectrum'
const FEATURED_NUMBER = 11126

const STATUS_TABS = ['All', 'Merged', 'Open', 'Draft', 'Closed']

function isFeaturedPr(item) {
  return (
    String(item?.repoFullName || '').toLowerCase() === FEATURED_REPO &&
    item?.number === FEATURED_NUMBER
  )
}

function formatDisplayDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatUpdatedTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function filterByStatus(items, statusTab) {
  if (statusTab === 'All') return items
  return items.filter((item) => item.status === statusTab)
}

function countByStatus(items) {
  const counts = { All: items.length, Merged: 0, Open: 0, Draft: 0, Closed: 0 }
  for (const item of items) {
    if (counts[item.status] !== undefined) counts[item.status] += 1
  }
  return counts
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

function PullRequestRow({ item, showOriginalTitle = false }) {
  const hasDistinctOriginal =
    showOriginalTitle && item.originalTitle && item.originalTitle !== item.title

  return (
    <li className="py-3.5 transition-colors hover:bg-[var(--surface-secondary)]/50">
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        title={item.originalTitle || item.title}
        className="group grid gap-2 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus)] md:grid-cols-[14rem_1fr_auto] md:items-center md:gap-4"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <RepoIcon repo={item.repoFullName || item.displayRepo} className="h-4 w-4" />
          <div className="min-w-0">
            <p className="truncate font-sans text-[14px] font-medium text-[var(--ink)] group-hover:text-[var(--link)]">
              {item.displayRepo}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 font-mono text-[12px] text-[var(--muted-ink)]">
              <span className="tabular-nums">{item.prLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatDisplayDate(item.displayDate || item.createdAt)}
              </span>
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <span className="inline-flex max-w-full items-start gap-1 text-[14px] font-medium leading-6 text-[var(--ink)] group-hover:text-[var(--link)] group-hover:underline">
            <span className="break-words">{item.title}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="mt-1 h-3.5 w-3.5 shrink-0 text-[var(--muted-ink)]"
            />
          </span>
          {hasDistinctOriginal && (
            <p className="break-words font-mono text-[12px] text-[var(--muted-ink)]">
              {item.originalTitle}
            </p>
          )}
        </div>

        <div className="md:justify-self-end">
          <StatusBadge status={item.status} />
        </div>
      </a>
    </li>
  )
}

function StatusTabs({ activeTab, onSelect, counts }) {
  return (
    <div
      role="tablist"
      aria-label="Filter pull requests by status"
      className="flex flex-wrap gap-1.5"
    >
      {STATUS_TABS.map((tab) => {
        const active = activeTab === tab
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(tab)}
            className={`tactile inline-flex min-h-9 items-center gap-1.5 rounded-[8px] border px-2.5 py-1 font-sans text-[13px] font-medium ${
              active
                ? 'border-[var(--action)] bg-[var(--action)] text-[var(--action-ink)]'
                : 'border-[var(--divider)] bg-[var(--surface-primary)] text-[var(--secondary)] hover:border-[var(--control-border)] hover:text-[var(--ink)]'
            }`}
          >
            <span>{tab}</span>
            <span className="font-mono text-[12px] tabular-nums">{counts[tab] ?? 0}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function OpenSource() {
  const { result, loading, refreshing, error, lastUpdatedAt, refresh } = useGithubPullRequests(
    SITE.githubUsername,
  )
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalStatus, setModalStatus] = useState('All')
  const [modalSort, setModalSort] = useState('newest')
  const [searchQuery, setSearchQuery] = useState('')

  const featured = FEATURED_OPEN_SOURCE

  // Complete normalized PR dataset (never removes Adobe #11126).
  const allItems = useMemo(() => result?.data?.items || [], [result])
  const stats = result?.data?.stats?.all || { total: 0, merged: 0, open: 0, draft: 0, closed: 0 }
  const privateCount = result?.data?.privateCount ?? null
  const liveFeatured = useMemo(() => allItems.find(isFeaturedPr), [allItems])

  const tabCounts = useMemo(() => countByStatus(allItems), [allItems])

  // Prevent visual duplication of Adobe #11126 only on the default homepage view
  // where its featured card is directly above.
  const isDefaultView = statusFilter === 'All'
  const inlineFiltered = useMemo(() => {
    const matched = filterByStatus(allItems, statusFilter)
    return isDefaultView ? matched.filter((item) => !isFeaturedPr(item)) : matched
  }, [allItems, statusFilter, isDefaultView])

  const inlineVisible = inlineFiltered.slice(0, 5)

  const modalFiltered = useMemo(() => {
    const statusMatched = filterByStatus(allItems, modalStatus)
    const rawQuery = searchQuery.trim().toLowerCase()
    const numericQuery = rawQuery.replace(/^#/, '')

    const searched = !rawQuery
      ? statusMatched
      : statusMatched.filter((item) => {
          return (
            item.displayRepo.toLowerCase().includes(rawQuery) ||
            item.repoFullName.toLowerCase().includes(rawQuery) ||
            item.title.toLowerCase().includes(rawQuery) ||
            item.originalTitle.toLowerCase().includes(rawQuery) ||
            item.prLabel.toLowerCase().includes(rawQuery) ||
            String(item.number).includes(numericQuery)
          )
        })

    return [...searched].sort((a, b) => {
      const diff = Date.parse(b.createdAt) - Date.parse(a.createdAt)
      return modalSort === 'oldest' ? -diff : diff
    })
  }, [allItems, modalStatus, searchQuery, modalSort])

  const updatedTime = formatUpdatedTime(lastUpdatedAt)
  const statTiles = [
    { key: 'All', label: 'Total PRs', value: stats.total },
    { key: 'Merged', label: 'Merged', value: stats.merged },
    { key: 'Open', label: 'Open', value: stats.open },
    { key: 'Draft', label: 'Draft', value: stats.draft },
  ]

  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--page)]"
    >
      <div id="contributions" className="section-wrap scroll-mt-[68px]">
        {/* Heading + manual refresh + subtle sync indicator */}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 id="open-source-heading" className="section-heading">
                Open Source
              </h2>
              <button
                type="button"
                onClick={refresh}
                aria-label="Refresh pull requests"
                title="Refresh pull requests"
                className="tactile inline-flex h-7 w-7 items-center justify-center rounded-[6px] border border-[var(--divider)] bg-[var(--surface-primary)] text-[var(--secondary)] hover:border-[var(--control-border)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[var(--link)]' : ''}`}
                />
              </button>
            </div>
            <p className="mt-1 text-[14px] text-[var(--secondary)]">
              Contributions to my own projects and the open-source community.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-[12px] text-[var(--muted-ink)]">
            {refreshing && (
              <span role="status" aria-live="polite" className="text-[var(--link)]">
                Syncing…
              </span>
            )}
            {updatedTime && (
              <span>Updated {updatedTime}</span>
            )}
          </div>
        </div>

        {/* Featured Adobe contribution */}
        <article className="editorial-card mt-6 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-[var(--divider)] bg-[var(--surface-secondary)]">
                <RepoIcon repo={featured.repo} className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[12px] text-[var(--muted-ink)]">
                  Featured · {featured.repo} {featured.prLabel}
                </p>
                <h3 className="mt-0.5 font-heading text-[24px] font-semibold leading-tight text-[var(--ink)] md:text-[26px]">
                  {featured.title}
                </h3>
              </div>
            </div>
            <StatusBadge status={liveFeatured?.status || featured.status} />
          </div>

          <p className="mt-3 max-w-[68ch] text-[15px] leading-[1.6] text-[var(--secondary)]">
            {featured.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
            <a
              href={featured.prUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 font-medium text-[var(--link)] underline decoration-[var(--link)]/55 underline-offset-4 hover:text-[var(--link-hover)]"
            >
              Read PR {featured.prLabel}
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            <a
              href={featured.issueUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-1 text-[var(--secondary)] hover:text-[var(--ink)]"
            >
              Issue {featured.issueLabel}
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>
            {liveFeatured?.displayDate && (
              <span className="font-mono text-[12px] tabular-nums text-[var(--muted-ink)]">
                Merged {formatDisplayDate(liveFeatured.displayDate)}
              </span>
            )}
          </div>

          <details className="mt-3 border-t border-[var(--divider)] pt-3">
            <summary className="inline-flex cursor-pointer items-center gap-1.5 font-sans text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]">
              <span>Technical details</span>
              <ChevronDown
                aria-hidden="true"
                className="details-chevron h-4 w-4 transition-transform duration-200"
              />
            </summary>
            <div className="mt-3 space-y-3">
              <p className="font-mono text-[12px] text-[var(--muted-ink)]">
                {liveFeatured?.originalTitle || featured.originalTitle}
              </p>
              <p className="max-w-[68ch] text-[14px] leading-6 text-[var(--secondary)]">
                {featured.problem} {featured.solution}
              </p>
              <p className="font-mono text-[12px] text-[var(--muted-ink)]">
                {featured.stack.join(' · ')}
              </p>
              <ContextProviderDiagram />
            </div>
          </details>
        </article>

        {/* Simple four-stat summary bar (linked to status tabs) */}
        <dl className="mt-5 grid grid-cols-2 divide-y divide-[var(--divider)] rounded-[10px] border border-[var(--divider)] bg-[var(--surface-primary)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {statTiles.map((stat) => (
            <div key={stat.key} className="px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => setStatusFilter(stat.key)}
                className="group w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
              >
                <dt className="font-mono text-[12px] text-[var(--muted-ink)] group-hover:text-[var(--ink)]">
                  {stat.label}
                </dt>
                <dd className="mt-0.5 font-sans text-[22px] font-semibold leading-tight tracking-tight tabular-nums text-[var(--ink)]">
                  {result ? stat.value : loading ? '…' : '—'}
                </dd>
              </button>
            </div>
          ))}
        </dl>

        {privateCount !== null && privateCount > 0 && (
          <p className="mt-2 font-mono text-[12px] text-[var(--muted-ink)]">
            +{privateCount} anonymous private contribution{privateCount === 1 ? '' : 's'} (details kept private)
          </p>
        )}

        {/* Filter bar: 5 simple status tabs */}
        <div className="mt-4">
          <StatusTabs
            activeTab={statusFilter}
            onSelect={setStatusFilter}
            counts={tabCounts}
          />
        </div>

        {error && result && (
          <p role="status" className="mt-2.5 font-mono text-[12px] text-[var(--muted-ink)]">
            {error}. Showing the last saved results.
          </p>
        )}

        {/* Recent pull request rows (5 initially) */}
        <div className="mt-3 rounded-[14px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4 md:px-5">
          {loading && allItems.length === 0 ? (
            <div role="status" aria-live="polite" className="space-y-3 py-5">
              {[0, 1, 2, 3, 4].map((row) => (
                <div
                  key={row}
                  className="h-10 animate-pulse rounded-[8px] bg-[var(--surface-secondary)]"
                />
              ))}
            </div>
          ) : error && allItems.length === 0 ? (
            <div role="status" className="flex flex-col items-center gap-2 py-8 text-center">
              <p className="text-[14px] text-[var(--secondary)]">
                {error}. View the live list directly on GitHub.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4 text-[13px] font-medium">
                <button
                  type="button"
                  onClick={refresh}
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
            <p className="py-8 text-center text-[14px] text-[var(--muted-ink)]">
              No pull requests match this filter.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--divider)]">
              {inlineVisible.map((item) => (
                <PullRequestRow key={item.id || item.key} item={item} />
              ))}
            </ul>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            {allItems.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setModalStatus(statusFilter)
                  setModalSort('newest')
                  setSearchQuery('')
                  setModalOpen(true)
                }}
                className="tactile inline-flex min-h-10 items-center rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] px-4 py-2 font-sans text-[13px] font-medium text-[var(--ink)] hover:bg-[var(--surface-secondary)]"
              >
                View all pull requests ({allItems.length})
              </button>
            )}

            <details>
              <summary className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-sans text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]">
                <span>Issue reproductions ({OPEN_SOURCE_ISSUES.length})</span>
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
            className="inline-flex min-h-9 items-center gap-1 font-sans text-[13px] font-medium text-[var(--link)] hover:underline"
          >
            View on GitHub
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Searchable modal with complete PR dataset (includes Adobe #11126) */}
      <DialogModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Pull requests (${allItems.length})`}
        subtitle="Public pull requests excluding Storybook and Checkstyle"
        wide
      >
        <div className="space-y-4">
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <label className="flex flex-1 items-center gap-2 rounded-[8px] border border-[var(--control-border)] bg-[var(--page)] px-3 py-2">
              <Search aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--muted-ink)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by repository, PR number, or title…"
                aria-label="Search pull requests"
                className="w-full bg-transparent text-[14px] text-[var(--ink)] placeholder:text-[var(--muted-ink)] focus:outline-none"
              />
            </label>

            <div className="relative inline-flex shrink-0 items-center">
              <select
                aria-label="Sort pull requests"
                value={modalSort}
                onChange={(event) => setModalSort(event.target.value)}
                className="min-h-9 appearance-none rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] py-1 pl-3 pr-8 font-sans text-[13px] font-medium text-[var(--ink)] hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--muted-ink)]"
              />
            </div>
          </div>

          <StatusTabs
            activeTab={modalStatus}
            onSelect={setModalStatus}
            counts={tabCounts}
          />

          <div className="max-h-[55vh] overflow-y-auto rounded-[10px] border border-[var(--divider)] bg-[var(--page)] px-4">
            {modalFiltered.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-[var(--muted-ink)]">
                No matching pull requests found.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--divider)]">
                {modalFiltered.map((item) => (
                  <PullRequestRow
                    key={item.id || item.key}
                    item={item}
                    showOriginalTitle
                  />
                ))}
              </ul>
            )}
          </div>
        </div>
      </DialogModal>
    </section>
  )
}
