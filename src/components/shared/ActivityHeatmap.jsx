import { useEffect, useMemo, useRef, useState } from 'react'
import { buildCalendarColumns, getActivityDateRange, getTimeUntilNextDay } from '@/lib/activityCalendar'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LABEL_COLUMN_WIDTH = 28
const COLUMN_GAP = 8

/* Clear low-to-high seven-colour blue scales */
const palettes = {
  github: {
    light: ['#c8e5f3', '#4FB3DA', '#1786B4', '#0F5E83', '#04202E'],
    dark: ['#04202E', '#0F5E83', '#1786B4', '#4FB3DA', '#E1F2FA'],
  },
  leetcode: {
    light: ['#c8e5f3', '#4FB3DA', '#1786B4', '#0F5E83', '#0A3C55'],
    dark: ['#04202E', '#0A3C55', '#1786B4', '#4FB3DA', '#98D5EE'],
  },
}

const dateText = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

export default function ActivityHeatmap({ activities, platform, activityLabel, totalCount }) {
  const [colorScheme, setColorScheme] = useState('dark')
  const [containerWidth, setContainerWidth] = useState(0)
  const [dateRange, setDateRange] = useState(() => getActivityDateRange())
  const containerRef = useRef(null)

  useEffect(() => {
    const root = document.documentElement
    const updateColorScheme = () =>
      setColorScheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark')
    const observer = new MutationObserver(updateColorScheme)

    updateColorScheme()
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    return () => observer.disconnect()
  }, [])

  const calendar = useMemo(() => buildCalendarColumns(activities, dateRange), [activities, dateRange])

  const label = activityLabel.toLowerCase()
  const colors = palettes[platform][colorScheme]
  const total = totalCount ?? activities.reduce((sum, activity) => sum + activity.count, 0)
  const cellShadow =
    colorScheme === 'light'
      ? 'inset 0 0 0 1px rgba(4, 32, 46, 0.14)'
      : 'inset 0 0 0 1px rgba(152, 213, 238, 0.14)'
  const blockGap = containerWidth >= 768 ? 3 : 2
  const blockSize =
    calendar.weeks.length && containerWidth
      ? Math.max(
          6,
          Math.min(
            13,
            Math.floor(
              (containerWidth -
                LABEL_COLUMN_WIDTH -
                COLUMN_GAP -
                (calendar.weeks.length - 1) * blockGap) /
                calendar.weeks.length,
            ),
          ),
        )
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
    const timeout = window.setTimeout(() => setDateRange(getActivityDateRange()), getTimeUntilNextDay())
    return () => window.clearTimeout(timeout)
  }, [dateRange])

  return (
    <div ref={containerRef} className="flex w-full min-w-0 flex-col gap-3">
      <div className="flex items-start gap-2">
        <div
          aria-hidden="true"
          className="grid shrink-0 text-right font-mono text-[10px] leading-none text-[var(--secondary)]"
          style={{
            width: LABEL_COLUMN_WIDTH,
            gridTemplateRows: `repeat(7, ${blockSize}px)`,
            rowGap: blockGap,
            paddingTop: 20,
          }}
        >
          {WEEKDAYS.map((weekday) => (
            <span key={weekday} className="flex items-center justify-end">
              {['Mon', 'Wed', 'Fri'].includes(weekday) ? weekday : ''}
            </span>
          ))}
        </div>

        <div className="shrink-0" style={{ width: gridWidth }}>
          <div
            className="relative mb-1 h-[16px] font-mono text-[10px] text-[var(--secondary)]"
            style={{ width: gridWidth }}
          >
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

          <div
            role="img"
            aria-label={`${platform} activity graph: ${new Intl.NumberFormat().format(total)} ${label} in the last 12 months`}
            className="flex"
            style={{ gap: blockGap }}
          >
            {calendar.weeks.map((week, columnIndex) => (
              <div key={columnIndex} className="grid shrink-0 grid-rows-7" style={{ gap: blockGap }}>
                {week.map((activity, weekdayIndex) => {
                  if (!activity) {
                    return <span key={weekdayIndex} aria-hidden="true" style={{ width: blockSize, height: blockSize }} />
                  }
                  const tooltip = `${activity.count} ${label} on ${dateText(activity.date)}`
                  const level = activity.count <= 1 ? activity.count : Math.max(2, activity.level)
                  return (
                    <span
                      key={activity.date}
                      title={tooltip}
                      aria-label={tooltip}
                      className="block rounded-[2px]"
                      style={{
                        width: blockSize,
                        height: blockSize,
                        backgroundColor: colors[level] || colors[0],
                        boxShadow: cellShadow,
                      }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--secondary)]">
        <span className="tabular-nums">
          {new Intl.NumberFormat().format(total)} {label} in the last 12 months
        </span>
        <div className="flex items-center gap-1" aria-label="Activity colour scale from low to high">
          <span className="mr-1">Low</span>
          {colors.map((color, level) => (
            <span
              key={level}
              aria-hidden="true"
              className="rounded-[2px]"
              style={{
                width: Math.max(9, blockSize),
                height: Math.max(9, blockSize),
                backgroundColor: color,
                boxShadow: cellShadow,
              }}
            />
          ))}
          <span className="ml-1">High</span>
        </div>
      </div>
    </div>
  )
}
