import { useEffect, useMemo, useState } from 'react'
import ActivityHeatmap from '@/components/shared/ActivityHeatmap'
import { fetchLeetCodeStats, getCachedLeetCodeStats, LEETCODE_CACHE_TTL } from '@/lib/leetcodeStats'
import { getActivityDateRange, getTimeUntilNextMonth } from '@/lib/activityCalendar'

const PROFILE_URL = 'https://leetcode.com/u/Jayeshchoudhary9503/'

function formatRank(rank) {
  return rank ? `#${new Intl.NumberFormat('en-US').format(rank)}` : '—'
}

export default function LeetCodeStats() {
  const username = 'Jayeshchoudhary9503'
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
      const cachedRangeMatches = cached?.data?.activities?.[0]?.date === range.startDate
        && cached?.data?.activities?.at(-1)?.date === range.endDate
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
      Math.max(Math.min(refreshDelay, getTimeUntilNextMonth()), 1000),
    )

    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timeout)
    }
  }, [username, retryKey])

  const totalSolved = useMemo(() => {
    const solved = result?.data?.solved
    return solved ? solved.easy + solved.medium + solved.hard : null
  }, [result])
  const hasActivity = result?.data?.activities?.some(({ count }) => count > 0)

  return (
    <div className="flex w-full flex-col">
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
        {[
          ['Global Rank', formatRank(result?.data?.ranking)],
          ['Total Solved', totalSolved === null ? '—' : totalSolved],
          ['Easy', result?.data?.solved?.easy ?? '—'],
          ['Medium', result?.data?.solved?.medium ?? '—'],
          ['Hard', result?.data?.solved?.hard ?? '—'],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-background)] px-3 py-2 text-center">
            <div className="font-['var(--font-dm-mono)'] text-[10px] uppercase tracking-wide text-[var(--theme-muted)]">{label}</div>
            <div className="mt-1 font-['var(--font-cormorant)'] text-xl font-semibold text-[var(--theme-text)]">{value}</div>
          </div>
        ))}
      </div>

      <div className="flex min-h-[140px] w-full justify-start overflow-x-auto py-2">
        {result?.data?.activities ? (
          hasActivity ? (
            <ActivityHeatmap activities={result.data.activities} platform="leetcode" activityLabel="submissions" />
          ) : (
            <div className="flex min-h-[140px] items-center justify-center px-4 text-center font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)]">
              No submission activity found for the last 12 months.
            </div>
          )
        ) : loading ? (
          <div role="status" aria-live="polite" className="flex min-h-[140px] items-center justify-center text-xs font-['var(--font-dm-mono)'] text-[var(--theme-muted)]">
            Loading LeetCode statistics…
          </div>
        ) : (
          <div role="status" className="flex min-h-[140px] flex-col items-center justify-center gap-3 px-4 text-center">
            <p className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)]">
              LeetCode statistics are temporarily unavailable.
            </p>
            <button
              type="button"
              onClick={() => setRetryKey((key) => key + 1)}
              className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-accent)] hover:underline"
            >
              Try again
            </button>
          </div>
        )}
      </div>
      {error && result && (
        <p role="status" className="mt-1 text-center font-['var(--font-dm-mono)'] text-[10px] text-[var(--theme-muted)]">
          Showing cached data; refresh will be retried later.
        </p>
      )}

      <div className="mt-4 flex w-full flex-col items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-4 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] sm:flex-row">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#f89f1b]" />
          leetcode.com/u/{username}
        </span>
        <a href={PROFILE_URL} target="_blank" rel="noopener noreferrer" className="text-[var(--theme-accent)] hover:underline">
          View LeetCode Profile →
        </a>
      </div>
    </div>
  )
}
