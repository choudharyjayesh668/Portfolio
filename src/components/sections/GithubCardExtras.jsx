import { useEffect, useState } from 'react'
import {
  fetchGithubPullRequestStats,
  getCachedGithubPullRequestStats,
  GITHUB_PR_STATS_CACHE_TTL,
} from '@/lib/githubPullRequestStats'
import { SITE, SNAPSHOT_STATS } from '@/lib/portfolioData'

function formatCount(count) {
  return new Intl.NumberFormat('en-US').format(count)
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function GithubPullRequestStats() {
  const username = SITE.githubUsername
  const [result, setResult] = useState(() => getCachedGithubPullRequestStats(username))
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const cached = getCachedGithubPullRequestStats(username)
    if (cached) setResult(cached)

    const refresh = async () => {
      if (cached?.fresh && retry === 0) {
        setFailed(false)
        return
      }
      try {
        const next = await fetchGithubPullRequestStats(username, controller.signal)
        if (active) {
          setResult({ ...next, fresh: true })
          setFailed(false)
        }
      } catch (requestError) {
        if (active && requestError.name !== 'AbortError') setFailed(true)
      }
    }

    refresh()
    const refreshDelay = cached?.fresh
      ? GITHUB_PR_STATS_CACHE_TTL - (Date.now() - cached.fetchedAt)
      : GITHUB_PR_STATS_CACHE_TTL
    const timer = window.setTimeout(() => setRetry((current) => current + 1), Math.max(refreshDelay, 1000))
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [username, retry])

  const all = result?.data?.all || SNAPSHOT_STATS.githubAll
  const external = result?.data?.external || SNAPSHOT_STATS.githubExternal
  const sourceLabel = result
    ? `Live cache · ${formatDate(result.fetchedAt)}`
    : `Snapshot as of ${SNAPSHOT_STATS.date}`

  return (
    <div className="mb-5 space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={SITE.links.allPrs}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-lg border border-[var(--divider)] bg-[var(--page)] p-3.5 transition-colors hover:border-[var(--control-border)]"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--secondary)]">
              All public PRs authored
            </span>
            <span className="font-mono text-[11px] text-[var(--link)] group-hover:underline">
              View ↗
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCount(all.total)}
            </span>
            <span className="font-mono text-[11px] text-[var(--secondary)]">
              {formatCount(all.merged)} merged · {formatCount(all.open)} open · {formatCount(all.closedUnmerged)} closed
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--secondary)]">Includes my own repositories.</p>
        </a>

        <a
          href={SITE.links.externalPrs}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-lg border border-[var(--divider)] bg-[var(--page)] p-3.5 transition-colors hover:border-[var(--control-border)]"
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--secondary)]">
              Outside my repositories
            </span>
            <span className="font-mono text-[11px] text-[var(--link)] group-hover:underline">
              View ↗
            </span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="font-heading text-3xl font-semibold tabular-nums text-[var(--ink)]">
              {formatCount(external.total)}
            </span>
            <span className="font-mono text-[11px] text-[var(--secondary)]">
              {formatCount(external.merged)} merged · {formatCount(external.openForReview)} open · {formatCount(external.draft)} draft
            </span>
          </div>
          <p className="mt-1 text-[11px] text-[var(--secondary)]">
            {formatCount(external.closedUnmerged)} closed without merge. Includes student collaboration.
          </p>
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--theme-muted)]">
        <span>{failed && !result ? `Showing snapshot as of ${SNAPSHOT_STATS.date} (API unavailable).` : sourceLabel}</span>
        {failed && (
          <button
            type="button"
            onClick={() => setRetry((current) => current + 1)}
            className="text-[var(--theme-accent)] hover:underline"
          >
            Retry live stats
          </button>
        )}
      </div>
    </div>
  )
}
