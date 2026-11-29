const DAY_MS = 24 * 60 * 60 * 1000

export function getActivityDateRange(now = new Date()) {
  const year = now.getUTCFullYear()
  const month = now.getUTCMonth()
  return {
    startDate: new Date(Date.UTC(year, month - 11, 1)).toISOString().slice(0, 10),
    endDate: new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0, 10),
  }
}

export function getTimeUntilNextMonth(now = new Date()) {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1) - now.getTime() + 50
}

export function buildCalendarColumns(activities, range = getActivityDateRange()) {
  const dayMap = new Map(activities.map((activity) => [activity.date, activity]))
  const startDate = Date.parse(`${range.startDate}T00:00:00Z`)
  const endDate = Date.parse(`${range.endDate}T00:00:00Z`)
  const firstWeekMonday = startDate - (((new Date(startDate).getUTCDay() + 6) % 7) * DAY_MS)
  const weekCount = Math.floor((endDate - firstWeekMonday) / (7 * DAY_MS)) + 1
  const weeks = Array.from({ length: weekCount }, (_, weekIndex) =>
    Array.from({ length: 7 }, (_, weekdayIndex) => {
      const date = new Date(firstWeekMonday + ((weekIndex * 7 + weekdayIndex) * DAY_MS)).toISOString().slice(0, 10)
      if (date < range.startDate || date > range.endDate) return null
      return dayMap.get(date) || { date, count: 0, level: 0 }
    }),
  )
  const monthLabels = weeks.flatMap((week, columnIndex) => {
    const firstOfMonth = week.find((activity) => activity?.date.slice(-2) === '01')
    if (!firstOfMonth) return []
    return [{ columnIndex, label: new Date(`${firstOfMonth.date}T12:00:00Z`).toLocaleDateString(undefined, { month: 'short' }) }]
  })

  return { weeks, monthLabels }
}
