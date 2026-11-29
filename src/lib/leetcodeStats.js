import { getActivityDateRange } from '@/lib/activityCalendar'

const CACHE_PREFIX = 'leetcode-stats-v1:'
export const LEETCODE_CACHE_TTL = 30 * 60 * 1000

const query = `query userActivityDashboard($username: String!, $currentYear: Int!, $previousYear: Int!) {
  matchedUser(username: $username) {
    profile { ranking }
    submitStats { acSubmissionNum { difficulty count } }
    currentYearCalendar: userCalendar(year: $currentYear) { submissionCalendar }
    previousYearCalendar: userCalendar(year: $previousYear) { submissionCalendar }
  }
}`

function readCachedStats(username) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${username}`) || 'null')
    return cached && cached.data ? cached : null
  } catch {
    return null
  }
}

export function getCachedLeetCodeStats(username) {
  const cached = readCachedStats(username)
  return cached ? { ...cached, fresh: Date.now() - cached.fetchedAt < LEETCODE_CACHE_TTL } : null
}

function toActivities(calendarStrings, range) {
  const submissions = new Map()

  for (const calendarString of calendarStrings) {
    if (!calendarString) continue
    let calendar
    try {
      calendar = JSON.parse(calendarString)
    } catch {
      continue
    }

    if (calendar && typeof calendar === 'object') {
      Object.entries(calendar).forEach(([timestamp, count]) => {
        const date = new Date(Number(timestamp) * 1000).toISOString().slice(0, 10)
        submissions.set(date, (submissions.get(date) || 0) + Number(count || 0))
      })
    }
  }

  const start = Date.parse(`${range.startDate}T00:00:00Z`)
  const end = Date.parse(`${range.endDate}T00:00:00Z`)
  const dayCount = Math.floor((end - start) / (24 * 60 * 60 * 1000)) + 1

  return Array.from({ length: dayCount }, (_, index) => {
    const date = new Date(start + (index * 24 * 60 * 60 * 1000)).toISOString().slice(0, 10)
    const count = submissions.get(date) || 0
    return {
      date,
      count,
      level: count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4,
    }
  })
}

export async function fetchLeetCodeStats(username, signal) {
  const now = new Date()
  const currentYear = now.getUTCFullYear()
  const dateRange = getActivityDateRange(now)
  const variables = { username, currentYear, previousYear: currentYear - 1 }
  const params = new URLSearchParams({ query, variables: JSON.stringify(variables) })
  const targetUrl = `https://leetcode.com/graphql/?${params.toString()}`
  const response = await fetch(`https://proxy.cors.dev/${targetUrl}`, {
    method: 'GET',
    signal,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) throw new Error('LeetCode data request failed')
  const payload = await response.json()
  if (payload.errors?.length) throw new Error('LeetCode profile data is unavailable')

  const user = payload.data?.matchedUser
  if (!user) throw new Error('LeetCode profile was not found')

  const counts = user.submitStats?.acSubmissionNum
  if (!Array.isArray(counts)) throw new Error('LeetCode problem statistics are unavailable')
  const solved = Object.fromEntries(counts.map(({ difficulty, count }) => [difficulty.toLowerCase(), Number(count)]))
  const activities = toActivities([
    user.currentYearCalendar?.submissionCalendar,
    user.previousYearCalendar?.submissionCalendar,
  ], dateRange)
  const data = {
    ranking: Number(user.profile?.ranking) || null,
    solved: { easy: solved.easy || 0, medium: solved.medium || 0, hard: solved.hard || 0 },
    activities,
  }
  const result = { data, fetchedAt: Date.now() }

  try {
    localStorage.setItem(`${CACHE_PREFIX}${username}`, JSON.stringify(result))
  } catch {
    // The live response remains usable when browser storage is unavailable.
  }

  return result
}
