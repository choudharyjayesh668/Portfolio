import { useEffect, useMemo, useRef, useState } from 'react'
import { buildCalendarColumns, getActivityDateRange, getTimeUntilNextDay } from '@/lib/activityCalendar'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LABEL_COLUMN_WIDTH = 28
const COLUMN_GAP = 6

const palettes = {
  github: {
    light: ['#EFF6FA', '#98D5EE', '#4FB3DA', '#0F5E83', '#04202E'],
    dark: ['#102B3B', '#0F5E83', '#1786B4', '#4FB3DA', '#98D5EE'],
  },
  leetcode: {
    light: ['#EFF6FA', '#98D5EE', '#4FB3DA', '#1786B4', '#0A3C55'],
    dark: ['#102B3B', '#0A3C55', '#1786B4', '#4FB3DA', '#E1F2FA'],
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
  const scrollerRef = useRef(null)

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
      ? 'inset 0 0 0 1px rgba(4, 32, 46, 0.08)'
      : 'inset 0 0 0 1px rgba(240, 247, 250, 0.05)'

  // Expand cells proportionally to fill the widened desktop cards while staying scrollable on mobile.
  const blockGap = containerWidth >= 520 ? 3 : 2
  const fittedSize =
    calendar.weeks.length && containerWidth
      ? Math.floor(
          (containerWidth -
            LABEL_COLUMN_WIDTH -
            COLUMN_GAP -
            (calendar.weeks.length - 1) * blockGap) /
            calendar.weeks.length,
        )
      : 9
  const blockSize = containerWidth < 460 ? 9 : Math.max(8, Math.min(13, fittedSize))
  const gridWidth =
    calendar.weeks.length * blockSize + Math.max(0, calendar.weeks.length - 1) * blockGap

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(Math.floor(entry.contentRect.width))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Show the most recent activity immediately on narrower screens.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    if (scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = scroller.scrollWidth
    }
  }, [gridWidth, containerWidth])

  useEffect(() => {
    const timeout = window.setTimeout(() => setDateRange(getActivityDateRange()), getTimeUntilNextDay())
    return () => window.clearTimeout(timeout)
  }, [dateRange])

  return (
    <div ref={containerRef} className="flex w-full min-w-0 flex-col gap-2.5">
      <div
        ref={scrollerRef}
        className="w-full overflow-x-auto pb-1"
        aria-label={`${platform} activity calendar, scrollable horizontally on small screens`}
      >
        <div className="flex items-start" style={{ gap: COLUMN_GAP, width: 'max-content' }}>
          <div
            aria-hidden="true"
            className="sticky left-0 z-10 grid shrink-0 bg-[var(--surface-primary)] pr-1 text-right font-mono text-[11px] leading-none text-[var(--muted-ink)]"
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
              className="relative mb-1 h-[16px] font-mono text-[11px] text-[var(--muted-ink)]"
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
                      return (
                        <span
                          key={weekdayIndex}
                          aria-hidden="true"
                          style={{ width: blockSize, height: blockSize }}
                        />
                      )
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
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[var(--muted-ink)]">
        <span className="tabular-nums">
          {new Intl.NumberFormat().format(total)} {label} (12 mo)
        </span>
        <div className="flex items-center gap-1" aria-label="Activity colour scale from low to high">
          <span className="mr-1">Low</span>
          {colors.map((color, level) => (
            <span
              key={level}
              aria-hidden="true"
              className="rounded-[2px]"
              style={{
                width: 10,
                height: 10,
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
