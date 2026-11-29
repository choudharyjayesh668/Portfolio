import { useEffect, useMemo, useRef, useState } from 'react'
import { buildCalendarColumns, getActivityDateRange, getTimeUntilNextMonth } from '@/lib/activityCalendar'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LABEL_COLUMN_WIDTH = 28
const COLUMN_GAP = 8

const palettes = {
  github: {
    light: ['#e5e7eb', '#a8e6b0', '#58c86a', '#238e45', '#0d5b2a'],
    dark: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'],
  },
  leetcode: {
    light: ['#e5e7eb', '#ddd6fe', '#a78bfa', '#7c3aed', '#4c1d95'],
    dark: ['#161b22', '#2e1065', '#5b21b6', '#8b5cf6', '#c4b5fd'],
  },
}

const dateText = (date) => new Date(`${date}T12:00:00`).toLocaleDateString(
  undefined,
  { year: 'numeric', month: 'long', day: 'numeric' },
)

export default function ActivityHeatmap({ activities, platform, activityLabel, totalCount }) {
  const [colorScheme, setColorScheme] = useState('light')
  const [containerWidth, setContainerWidth] = useState(0)
  const [calendarMonth, setCalendarMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const containerRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    const updateColorScheme = () => setColorScheme(root.classList.contains('dark') ? 'dark' : 'light')
    const observer = new MutationObserver(updateColorScheme)

    updateColorScheme()
    observer.observe(root, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const dateRange = useMemo(() => getActivityDateRange(), [calendarMonth])
  const calendar = useMemo(() => buildCalendarColumns(activities, dateRange), [activities, dateRange])

  const label = activityLabel.toLowerCase()
  const colors = palettes[platform][colorScheme]
  const total = totalCount ?? activities.reduce((sum, activity) => sum + activity.count, 0)
  const blockGap = containerWidth >= 768 ? 3 : 2
  const blockSize = calendar.weeks.length && containerWidth
    ? Math.max(6, Math.min(15, Math.floor((containerWidth - LABEL_COLUMN_WIDTH - COLUMN_GAP - ((calendar.weeks.length - 1) * blockGap)) / calendar.weeks.length)))
    : 8
  const gridWidth = calendar.weeks.length * blockSize + Math.max(0, calendar.weeks.length - 1) * blockGap

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(
      () => setCalendarMonth(new Date().toISOString().slice(0, 7)),
      getTimeUntilNextMonth(),
    )
    return () => window.clearTimeout(timeout)
  }, [calendarMonth])

  return (
    <div ref={containerRef} className="flex w-full min-w-0 flex-col gap-3">
      <div className="flex items-start gap-2">
        <div
          aria-hidden="true"
          className="grid shrink-0 text-right font-['var(--font-dm-mono)'] text-xs leading-none text-[var(--theme-muted)]"
          style={{ width: LABEL_COLUMN_WIDTH, gridTemplateRows: `repeat(7, ${blockSize}px)`, rowGap: blockGap, paddingTop: 22 }}
        >
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="flex items-center justify-end">
              {['Mon', 'Wed', 'Fri'].includes(weekday) ? weekday : ''}
            </span>
          ))}
        </div>

        <div className="shrink-0" style={{ width: gridWidth }}>
          <div className="relative mb-1 h-[18px] font-['var(--font-dm-mono)'] text-sm text-[var(--theme-muted)]" style={{ width: gridWidth }}>
            {calendar.monthLabels.map(({ columnIndex, label: month }) => (
              <span
                key={`${columnIndex}-${month}`}
                className="absolute top-0 whitespace-nowrap"
                style={{ left: columnIndex * (blockSize + blockGap) }}
              >
                {month}
              </span>
            ))}
          </div>

          <div className="flex" style={{ gap: blockGap }}>
            {calendar.weeks.map((week, columnIndex) => (
              <div key={columnIndex} className="grid shrink-0 grid-rows-7" style={{ gap: blockGap }}>
                {week.map((activity, weekdayIndex) => {
                  if (!activity) return <span key={weekdayIndex} aria-hidden="true" style={{ width: blockSize, height: blockSize }} />
                  const tooltip = `${activity.count} ${label} on ${dateText(activity.date)}`
                  return (
                    <span
                      key={activity.date}
                      title={tooltip}
                      aria-label={tooltip}
                      tabIndex={0}
                      className="rounded-[2px] outline-none transition-transform hover:scale-125 focus-visible:scale-125 focus-visible:ring-2 focus-visible:ring-[var(--theme-accent)]"
                      style={{
                        display: 'block',
                        width: blockSize,
                        height: blockSize,
                        backgroundColor: colors[activity.level] || colors[0],
                        boxShadow: colorScheme === 'light'
                          ? 'inset 0 0 0 1px rgba(0, 0, 0, 0.08)'
                          : 'inset 0 0 0 1px rgba(255, 255, 255, 0.04)',
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)]">
        <span>{new Intl.NumberFormat().format(total)} {label} in the last 12 months</span>
        <div className="flex items-center gap-1.5" aria-label="Contribution levels: less to more">
          <span className="mr-1">Less</span>
          {colors.map((color, level) => (
            <span key={level} aria-hidden="true" className="rounded-[2px]" style={{ width: blockSize, height: blockSize, backgroundColor: color }} />
          ))}
          <span className="ml-1">More</span>
        </div>
      </div>
    </div>
  )
}
