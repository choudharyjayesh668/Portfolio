import { useEffect, useState } from 'react'
import ActivityHeatmap from '@/components/shared/ActivityHeatmap'
import { fetchLeetCodeStats, getCachedLeetCodeStats, LEETCODE_CACHE_TTL } from '@/lib/leetcodeStats'
import { getActivityDateRange, getTimeUntilNextDay } from '@/lib/activityCalendar'
import { SITE, SNAPSHOT_STATS } from '@/lib/portfolioData'

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function LeetCodeStats() {
  const username = SITE.leetcodeUsername
  const [result, setResult] = useState(() => getCachedLeetCodeStats(username))
  const [loading, setLoading] = useState(() => !getCachedLeetCodeStats(username)?.fresh)
  const [error, setError] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    const refresh = async () => {
      const cached = getCachedLeetCodeStats(username)
      const range = getActivityDateRange()
      const cachedRangeMatches =
        cached?.data?.activities?.[0]?.date === range.startDate &&
        cached?.data?.activities?.at(-1)?.date === range.endDate
      if (cached) setResult(cached)
      if (cached?.fresh && cachedRangeMatches && retryKey === 0) {
        setLoading(false)
        setError(false)
        return
      }
      setLoading(!cached)
      try {
        const nextResult = await fetchLeetCodeStats(username, controller.signal)
        if (active) {
          setResult({ ...nextResult, fresh: true })
          setError(false)
        }
      } catch (requestError) {
        if (active && requestError.name !== 'AbortError') setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    refresh()
    const cached = getCachedLeetCodeStats(username)
    const refreshDelay = cached?.fresh ? LEETCODE_CACHE_TTL - (Date.now() - cached.fetchedAt) : LEETCODE_CACHE_TTL
    const timeout = window.setTimeout(
      () => setRetryKey((key) => key + 1),
      Math.min(Math.max(refreshDelay, 1000), getTimeUntilNextDay()),
    )

    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [username, retryKey])

  const liveSolved = result?.data?.solved
  const solved = liveSolved
    ? {
        total: liveSolved.easy + liveSolved.medium + liveSolved.hard,
        easy: liveSolved.easy,
        medium: liveSolved.medium,
        hard: liveSolved.hard,
      }
    : SNAPSHOT_STATS.leetcode
  const hasActivity = result?.data?.activities?.some(({ count }) => count > 0)
  const sourceLabel = result
    ? `Live cache · ${formatDate(result.fetchedAt)}`
    : `Snapshot as of ${SNAPSHOT_STATS.date}`

  return (
    <div className="flex w-full flex-1 flex-col justify-between gap-5">
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {[
            ['Total solved', solved.total],
            ['Easy', solved.easy],
            ['Medium', solved.medium],
            ['Hard', solved.hard],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border border-[var(--divider)] bg-[var(--page)] px-3 py-2.5 text-center"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--secondary)]">
                {label}
              </div>
              <div className="mt-1 font-heading text-2xl font-semibold tabular-nums text-[var(--ink)]">
                {value}
              </div>
            </div>
          ))}
        </div>

        <div className="flex w-full justify-start overflow-x-auto py-1">
          {result?.data?.activities && hasActivity ? (
            <ActivityHeatmap activities={result.data.activities} platform="leetcode" activityLabel="submissions" />
          ) : loading && !result ? (
            <div
              role="status"
              aria-live="polite"
              className="flex min-h-[120px] w-full items-center justify-center rounded-lg border border-dashed border-[var(--theme-border)] px-4 text-center font-mono text-xs text-[var(--theme-muted)]"
            >
              Loading live LeetCode activity…
            </div>
          ) : (
            <div
              role="status"
              className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--theme-border)] px-4 text-center"
            >
              <p className="text-sm text-[var(--theme-muted)]">
                {hasActivity === false
                  ? 'No LeetCode submissions recorded in the past 12 months.'
                  : 'Live LeetCode heatmap is unavailable right now. Problem counts above use the dated snapshot.'}
              </p>
              <div className="flex items-center gap-4 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setRetryKey((key) => key + 1)}
                  className="text-[var(--theme-accent)] hover:underline"
                >
                  Retry
                </button>
                <a
                  href={SITE.links.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--theme-accent)] hover:underline"
                >
                  Open LeetCode profile ↗
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3 font-mono text-[11px] text-[var(--theme-muted)]">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--decor)]" />
          {error && result ? 'Showing cached data' : sourceLabel}
        </span>
        <a
          href={SITE.links.leetcode}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--theme-accent)] hover:underline"
        >
          leetcode.com/u/{username} ↗
        </a>
      </div>
    </div>
  )
}
