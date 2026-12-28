import { useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowUpRight, ChevronDown } from 'lucide-react'
import { ARCHIVE_PROJECTS, CLIENT_WORK, PROJECTS } from '@/lib/portfolioData'
import { ProjectVisual } from '@/components/sections/ProjectVisuals'

const DOWNLOAD_CACHE_KEY = 'quickquit-downloads-v1'
const DOWNLOAD_CACHE_TTL = 6 * 60 * 60 * 1000

function dateString(date) {
  return date.toISOString().slice(0, 10)
}

function addMonths(date, months) {
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1))
  result.setUTCDate(
    Math.min(date.getUTCDate(), new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()),
  )
  return result
}

async function fetchQuickQuitDownloads() {
  const packageResponse = await fetch('https://registry.npmjs.org/quickquit')
  if (!packageResponse.ok) throw new Error('Could not read npm package metadata')
  const packageMetadata = await packageResponse.json()
  const firstPublished = new Date(packageMetadata.time?.created)
  if (Number.isNaN(firstPublished.getTime())) throw new Error('Package publish date is unavailable')

  const start = new Date(Date.UTC(firstPublished.getUTCFullYear(), firstPublished.getUTCMonth(), firstPublished.getUTCDate()))
  const end = new Date()
  const ranges = []
  while (start <= end) {
    const next = addMonths(start, 17)
    const chunkEnd = new Date(next.getTime() - 24 * 60 * 60 * 1000)
    const boundedEnd = chunkEnd < end ? chunkEnd : end
    ranges.push([dateString(start), dateString(boundedEnd)])
    start.setUTCDate(start.getUTCDate() + Math.floor((boundedEnd - start) / (24 * 60 * 60 * 1000)) + 1)
  }

  const results = await Promise.all(
    ranges.map(async ([from, to]) => {
      const response = await fetch(`https://api.npmjs.org/downloads/range/${from}:${to}/quickquit`)
      if (!response.ok) throw new Error('Could not read npm download statistics')
      return response.json()
    }),
  )
  return results.reduce(
    (total, result) => total + (result.downloads || []).reduce((sum, day) => sum + day.downloads, 0),
    0,
  )
}

function formatDownloads(count) {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(count)
}

function ProjectLinks({ links }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={
            link.primary
              ? 'inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[var(--theme-accent-fill)] px-4 py-2 font-mono text-xs font-medium text-[var(--theme-accent-ink)] transition-colors hover:bg-[var(--theme-accent-fill-hover)]'
              : 'inline-flex min-h-10 items-center gap-1 font-mono text-xs text-[var(--theme-text)] underline decoration-[var(--theme-border)] underline-offset-4 transition-colors hover:text-[var(--theme-accent)] hover:decoration-[var(--theme-accent)]'
          }
        >
          {link.label}
          <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
        </a>
      ))}
    </div>
  )
}

function ProjectDetails({ project }) {
  return (
    <details className="mt-4 border-t border-[var(--theme-border)] pt-3">
      <summary className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[var(--theme-muted)] transition-colors hover:text-[var(--theme-text)]">
        Technical details &amp; notes
        <ChevronDown
          aria-hidden="true"
          className="details-chevron h-3.5 w-3.5 transition-transform duration-200"
        />
      </summary>
      <div className="mt-3 space-y-2.5 text-sm leading-6 text-[var(--theme-muted)]">
        <p>
          <span className="font-medium text-[var(--theme-text)]">Key decision: </span>
          {project.technicalChoice}
        </p>
        <ul className="list-disc space-y-1 pl-5">
          {project.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
        {project.extraLinks && (
          <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 font-mono text-xs">
            {project.extraLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--theme-accent)] hover:underline"
              >
                {link.label}
                <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}
        <p className="pt-1 font-mono text-[11px] text-[var(--theme-muted)]">
          {project.stack.join(' · ')}
        </p>
      </div>
    </details>
  )
}

export default function Projects() {
  const [quickQuitDownloads, setQuickQuitDownloads] = useState(null)
  const [lead, ...rest] = PROJECTS

  useEffect(() => {
    let cancelled = false
    const cached = (() => {
      try {
        return JSON.parse(localStorage.getItem(DOWNLOAD_CACHE_KEY))
      } catch {
        return null
      }
    })()
    if (cached?.count >= 0 && Date.now() - cached.fetchedAt < DOWNLOAD_CACHE_TTL) {
      setQuickQuitDownloads(cached.count)
      return undefined
    }

    fetchQuickQuitDownloads()
      .then((count) => {
        if (cancelled) return
        setQuickQuitDownloads(count)
        try {
          localStorage.setItem(DOWNLOAD_CACHE_KEY, JSON.stringify({ count, fetchedAt: Date.now() }))
        } catch {
          // Storage can be unavailable.
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-background)] py-16 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="max-w-2xl">
          <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
            <span aria-hidden="true" className="section-rule" />
            <span>Selected work</span>
          </p>
          <h2
            id="projects-heading"
            className="mt-2 font-heading text-[clamp(2.25rem,4.5vw,3.5rem)] font-semibold leading-[1.06] tracking-tight text-[var(--theme-text)]"
          >
            Projects
          </h2>
        </div>

        {/* Lead project — QuickQuit */}
        <article className="mt-10 grid gap-8 border-t border-[var(--divider)] pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                {lead.label}
              </p>
              {quickQuitDownloads !== null && (
                <span
                  title="Cumulative npm downloads (distinct from unique users)"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-1 font-mono text-[11px] font-medium tabular-nums text-[var(--theme-text)]"
                >
                  <ArrowDownToLine aria-hidden="true" className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                  {formatDownloads(quickQuitDownloads)} npm downloads
                </span>
              )}
            </div>

            <h3 className="mt-3 font-heading text-3xl font-semibold text-[var(--theme-text)] md:text-4xl">
              {lead.title}
            </h3>
            <p className="mt-2 text-base font-medium leading-7 text-[var(--theme-text)]">
              {lead.tagline}
            </p>
            <p className="mt-3 text-sm leading-7 text-[var(--theme-muted)] md:text-[15px]">
              {lead.summary}
            </p>

            <div className="mt-6">
              <ProjectLinks links={lead.links} />
            </div>

            <ProjectDetails project={lead} />
          </div>

          <ProjectVisual kind={lead.kind} />
        </article>

        {/* Remaining five core projects */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {rest.map((project, index) => {
            const isFullLast = rest.length % 2 === 1 && index === rest.length - 1
            return (
              <article
                key={project.id}
                className={`flex flex-col justify-between rounded-xl border border-[var(--divider)] bg-[var(--page)] p-6 transition-colors hover:border-[var(--control-border)] ${
                  isFullLast ? 'md:col-span-2 md:grid md:grid-cols-[1fr_1fr] md:gap-8 md:items-start' : ''
                }`}
              >
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
                    {project.label}
                  </p>
                  <h3 className="mt-2 font-heading text-2xl font-semibold text-[var(--theme-text)] md:text-3xl">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-[15px] font-medium leading-6 text-[var(--theme-text)]">
                    {project.tagline}
                  </p>
                  <p className="mt-2.5 text-sm leading-6 text-[var(--theme-muted)]">
                    {project.summary}
                  </p>
                  {project.note && (
                    <p className="mt-3 rounded-md border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-2 font-mono text-[11px] leading-5 text-[var(--theme-muted)]">
                      {project.note}
                    </p>
                  )}

                  {!isFullLast && (
                    <div className="mt-5">
                      <ProjectVisual kind={project.kind} />
                    </div>
                  )}

                  <div className="mt-5">
                    <ProjectLinks links={project.links} />
                  </div>

                  <ProjectDetails project={project} />
                </div>

                {isFullLast && (
                  <div className="mt-5 md:mt-0">
                    <ProjectVisual kind={project.kind} />
                  </div>
                )}
              </article>
            )
          })}
        </div>

        {/* Further work — compact archive */}
        <div className="mt-12 border-t border-[var(--theme-border)] pt-10">
          <div className="grid gap-10 lg:grid-cols-[1.45fr_0.55fr]">
            <div>
              <h3 className="font-heading text-2xl font-semibold text-[var(--theme-text)]">
                Further work
              </h3>
              <ul className="mt-4 divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]">
                {ARCHIVE_PROJECTS.map((item) => (
                  <li
                    key={item.url}
                    className="grid gap-1 py-3.5 sm:grid-cols-[14rem_1fr] sm:items-baseline sm:gap-4"
                  >
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--theme-accent)] hover:underline"
                    >
                      {item.title}
                      <ArrowUpRight aria-hidden="true" className="h-3 w-3 shrink-0" />
                    </a>
                    <span className="text-sm text-[var(--theme-muted)]">{item.summary}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-heading text-2xl font-semibold text-[var(--theme-text)]">
                Client work
              </h3>
              <ul className="mt-4 divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]">
                {CLIENT_WORK.map((item) => (
                  <li key={item.name} className="py-3.5">
                    <p className="font-mono text-xs font-medium text-[var(--theme-text)]">
                      {item.name}
                    </p>
                    <p className="mt-1 text-sm text-[var(--theme-muted)]">{item.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
