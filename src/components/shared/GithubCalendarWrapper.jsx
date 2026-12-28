import { useEffect, useState } from 'react'
import ActivityHeatmap from '@/components/shared/ActivityHeatmap'
import { getActivityDateRange, getTimeUntilNextDay } from '@/lib/activityCalendar'

export default function GithubCalendarWrapper({ username }) {
  const [activities, setActivities] = useState(null)
  const [total, setTotal] = useState(null)
  const [error, setError] = useState(false)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const now = new Date()
    const year = now.getUTCFullYear()
    const { startDate, endDate } = getActivityDateRange(now)

    fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${year}&y=${year - 1}&client=portfolio`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error('Contribution data request failed')
        return response.json()
      })
      .then((data) => {
        if (!Array.isArray(data.contributions)) {
          throw new Error('Complete contribution data is unavailable')
        }
        const rangeContributions = data.contributions.filter(({ date }) => date >= startDate && date <= endDate)
        const expectedDays =
          (Date.parse(`${endDate}T00:00:00Z`) - Date.parse(`${startDate}T00:00:00Z`)) / (24 * 60 * 60 * 1000) + 1
        if (rangeContributions.length !== expectedDays) throw new Error('Complete contribution data is unavailable')
        const contributionTotal = rangeContributions.reduce((sum, day) => sum + Number(day.count), 0)
        setActivities(rangeContributions)
        setTotal(contributionTotal)
        setError(false)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(true)
      })

    const dayTimeout = window.setTimeout(() => setRetryKey((key) => key + 1), getTimeUntilNextDay(now))
    return () => {
      controller.abort()
      window.clearTimeout(dayTimeout)
    }
  }, [username, retryKey])

  if (error) {
    return (
      <div
        role="status"
        className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[var(--theme-border)] px-4 text-center"
      >
        <p className="text-sm text-[var(--theme-muted)]">
          Live GitHub contribution graph is unavailable right now.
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
            href={`https://github.com/${username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--theme-accent)] hover:underline"
          >
            Open GitHub profile ↗
          </a>
        </div>
      </div>
    )
  }

  if (!activities) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-[120px] w-full items-center justify-center rounded-lg border border-dashed border-[var(--theme-border)] font-mono text-xs text-[var(--theme-muted)]"
      >
        Loading GitHub contributions…
      </div>
    )
  }

  return <ActivityHeatmap activities={activities} platform="github" activityLabel="contributions" totalCount={total} />
}
