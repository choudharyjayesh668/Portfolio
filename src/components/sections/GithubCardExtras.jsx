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
    ? `Cached ${formatDate(result.fetchedAt)}`
    : `Snapshot ${SNAPSHOT_STATS.date}`

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={SITE.links.allPrs}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3.5 py-3 transition-colors hover:border-[var(--control-border)]"
        >
          <p className="font-mono text-[12px] text-[var(--muted-ink)]">All PRs</p>
          <p className="mt-1 font-sans text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink)]">
            {formatCount(all.total)}
          </p>
          <p className="mt-1.5 font-mono text-[12px] text-[var(--secondary)]">
            {formatCount(all.merged)} merged · {formatCount(all.open)} open
          </p>
        </a>

        <a
          href={SITE.links.externalPrs}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3.5 py-3 transition-colors hover:border-[var(--control-border)]"
        >
          <p className="font-mono text-[12px] text-[var(--muted-ink)]">External PRs</p>
          <p className="mt-1 font-sans text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink)]">
            {formatCount(external.total)}
          </p>
          <p className="mt-1.5 font-mono text-[12px] text-[var(--secondary)]">
            {formatCount(external.merged)} merged · {formatCount(external.draft)} draft
          </p>
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[var(--muted-ink)]">
        <span>{failed && !result ? `Snapshot ${SNAPSHOT_STATS.date}` : sourceLabel}</span>
        {failed && (
          <button
            type="button"
            onClick={() => setRetry((current) => current + 1)}
            className="text-[var(--link)] hover:underline"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  )
}
