import { useEffect, useState } from 'react'
import {
  ArrowDownToLine,
  ArrowUpRight,
  ChevronDown,
  FileText,
  Folder,
  Mic,
  Search,
  Upload,
} from 'lucide-react'
import { ARCHIVE_PROJECTS, CLIENT_WORK, PROJECTS } from '@/lib/portfolioData'
import { ProjectVisual } from '@/components/sections/ProjectVisuals'
import DialogModal from '@/components/shared/DialogModal'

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
  if (!packageResponse.ok) throw new Error('npm metadata unavailable')
  const packageMetadata = await packageResponse.json()
  const firstPublished = new Date(packageMetadata.time?.created)
  if (Number.isNaN(firstPublished.getTime())) throw new Error('publish date unavailable')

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
      if (!response.ok) throw new Error('npm stats unavailable')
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

/* Realistic miniature product previews (164px tall, NO repeated hero keyboard) */
function ProductPreview({ kind, downloads }) {
  if (kind === 'quickquit') {
    const rows = [
      { app: 'Finder', kept: true, note: 'Always' },
      { app: 'Calculator', kept: true, note: 'Keep Open' },
      { app: 'Launch at login', kept: false, note: 'Optional' },
    ]
    return (
      <div
        aria-hidden="true"
        className="flex h-[164px] flex-col overflow-hidden rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--divider)] bg-[var(--surface-primary)] px-3 py-1.5">
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#E5685F]" />
            <span className="h-2 w-2 rounded-full bg-[#E9B949]" />
            <span className="h-2 w-2 rounded-full bg-[#5BB86F]" />
          </div>
          <span className="font-mono text-[11px] text-[var(--muted-ink)]">Settings</span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--accent)]">
            {downloads !== null ? `${formatDownloads(downloads)} dl` : 'macOS 13+'}
          </span>
        </div>
        <div className="flex flex-1 flex-col justify-between p-3">
          <p className="font-mono text-[11px] text-[var(--muted-ink)]">Keep Open list</p>
          <div className="space-y-2">
            {rows.map((r) => (
              <div
                key={r.app}
                className="flex items-center justify-between rounded-[6px] bg-[var(--surface-primary)] px-2.5 py-1.5 text-[12px]"
              >
                <span className="font-medium text-[var(--ink)]">{r.app}</span>
                <span
                  className={`inline-flex h-4 w-7 items-center rounded-full p-0.5 ${
                    r.kept ? 'justify-end bg-[var(--accent)]' : 'justify-start bg-[var(--divider)]'
                  }`}
                >
                  <span className="h-3 w-3 rounded-full bg-[var(--surface-primary)]" />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'voltdex') {
    return (
      <div
        aria-hidden="true"
        className="flex h-[164px] flex-col overflow-hidden rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] p-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-1.5 rounded-[6px] border border-[var(--divider)] bg-[var(--surface-primary)] px-2.5 py-1.5 font-mono text-[12px] text-[var(--ink)]">
            <Search className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>6 amp</span>
          </div>
          <span className="rounded-[5px] bg-[var(--surface-highlight)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--secondary)]">
            Demo
          </span>
        </div>
        <div className="mt-2.5 flex-1 space-y-1.5">
          {[
            { name: 'Modular 1-Way Switch', code: 'SW-6A-W', price: '₹85' },
            { name: '3-Pin Socket Shutter', code: 'SK-6A-W', price: '₹145' },
          ].map((item) => (
            <div
              key={item.code}
              className="flex items-center justify-between rounded-[6px] border border-[var(--divider)] bg-[var(--surface-primary)] px-2.5 py-1.5"
            >
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-[var(--ink)]">{item.name}</p>
                <p className="font-mono text-[11px] text-[var(--muted-ink)]">{item.code}</p>
              </div>
              <span className="shrink-0 font-mono text-[12px] font-medium tabular-nums text-[var(--accent)]">
                {item.price}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (kind === 'j-drive') {
    return (
      <div
        aria-hidden="true"
        className="flex h-[164px] flex-col overflow-hidden rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] p-3"
      >
        <div className="flex items-center gap-1.5 font-mono text-[12px] text-[var(--muted-ink)]">
          <Folder className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span className="truncate text-[var(--ink)]">My Drive / Semester 1</span>
        </div>
        <div className="mt-2 space-y-1.5">
          {[
            { name: 'DBMS-Notes.pdf', size: '2.4 MB' },
            { name: 'project-report.docx', size: '840 KB' },
          ].map((file) => (
            <div
              key={file.name}
              className="flex items-center justify-between rounded-[6px] border border-[var(--divider)] bg-[var(--surface-primary)] px-2.5 py-1.5 text-[12px]"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-[var(--ink)]">
                <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span className="truncate">{file.name}</span>
              </span>
              <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--muted-ink)]">
                {file.size}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-auto rounded-[6px] bg-[var(--surface-primary)] px-2.5 py-1.5">
          <div className="flex items-center justify-between font-mono text-[11px]">
            <span className="flex items-center gap-1 text-[var(--secondary)]">
              <Upload className="h-3 w-3 text-[var(--accent)]" />
              Uploading slides.pdf
            </span>
            <span className="tabular-nums text-[var(--accent)]">72%</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--divider)]">
            <div className="h-full w-[72%] rounded-full bg-[var(--accent)]" />
          </div>
        </div>
      </div>
    )
  }

  if (kind === 'speakfree') {
    return (
      <div
        aria-hidden="true"
        className="flex h-[164px] flex-col justify-between rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] p-3.5"
      >
        <div className="flex items-center gap-2 rounded-full border border-[var(--divider)] bg-[var(--surface-primary)] px-3 py-1.5 font-mono text-[12px] text-[var(--ink)]">
          <Mic className="h-3.5 w-3.5 text-[var(--accent)]" />
          <span>Hold Fn · Active</span>
        </div>
        <div className="rounded-[8px] border border-[var(--divider)] bg-[var(--surface-primary)] p-2.5 text-[13px] text-[var(--ink)]">
          “Kal demo hai, let’s test the build.”
        </div>
        <p className="font-mono text-[11px] text-[var(--muted-ink)]">
          Text-only sample · clipboard preserved
        </p>
      </div>
    )
  }

  if (kind === 'monsoon-twin') {
    return (
      <div
        aria-hidden="true"
        className="flex h-[164px] flex-col justify-between rounded-[10px] border border-[var(--divider)] bg-[#06141D] p-3"
      >
        <div className="flex items-center justify-between font-mono text-[11px] text-[#B6CBD6]">
          <span>32 × 36 Grid</span>
          <span className="text-[#4FB3DA]">+3°C BoB</span>
        </div>
        <div className="grid grid-cols-8 gap-1">
          {[
            '#0A3C55', '#0A3C55', '#0F5E83', '#0F5E83', '#1786B4', '#1786B4', '#0F5E83', '#0A3C55',
            '#0A3C55', '#0F5E83', '#1786B4', '#4FB3DA', '#4FB3DA', '#1786B4', '#0F5E83', '#0A3C55',
            '#0F5E83', '#1786B4', '#4FB3DA', '#98D5EE', '#4FB3DA', '#4FB3DA', '#1786B4', '#0F5E83',
            '#0A3C55', '#0F5E83', '#1786B4', '#4FB3DA', '#1786B4', '#0F5E83', '#0A3C55', '#0A3C55',
          ].map((bg, i) => (
            <span key={i} className="h-4 rounded-[2px]" style={{ backgroundColor: bg }} />
          ))}
        </div>
        <p className="font-mono text-[11px] text-[#90AAB9]">Illustrative schematic</p>
      </div>
    )
  }

  return (
    <div
      aria-hidden="true"
      className="flex h-[164px] flex-col justify-between rounded-[10px] border border-[var(--divider)] bg-[#06141D] p-3 font-mono text-[12px] text-[#E1F2FA]"
    >
      <span className="text-[11px] text-[#90AAB9]">jiludb.storage</span>
      <pre className="leading-5 text-[#B6CBD6]">
        {`db.insert("users", doc)\n-> HashMap.put(id, doc)\n-> serialize("data.jdb")`}
      </pre>
      <span className="text-[11px] text-[#4FB3DA]">Pure Java NIO</span>
    </div>
  )
}

export default function Projects() {
  const [quickQuitDownloads, setQuickQuitDownloads] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)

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

  const visibleProjects = showAll ? PROJECTS : PROJECTS.slice(0, 3)

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--surface-secondary)]"
    >
      <div className="section-wrap">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="projects-heading" className="section-heading">
            Projects
          </h2>

          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((prev) => !prev)}
            className="tactile inline-flex min-h-10 items-center rounded-[8px] border border-[var(--divider)] bg-[var(--surface-primary)] px-3.5 py-1.5 font-sans text-[13px] font-medium text-[var(--ink)] hover:border-[var(--control-border)] hover:bg-[var(--surface-highlight)]"
          >
            {showAll ? 'Show featured (3)' : `View all projects (${PROJECTS.length})`}
          </button>
        </div>

        {/* 3 balanced equal-height cards on desktop */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project) => (
            <article
              key={project.id}
              className="editorial-card editorial-card-hover flex h-full flex-col p-5"
            >
              <ProductPreview kind={project.kind} downloads={quickQuitDownloads} />

              <div className="mt-4 flex flex-1 flex-col">
                <p className="font-mono text-[12px] text-[var(--muted-ink)]">
                  {project.label}
                </p>
                <h3 className="mt-1 font-heading text-[28px] font-semibold leading-[1.1] text-[var(--ink)]">
                  {project.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.55] text-[var(--secondary)]">
                  {project.tagline}
                </p>
                <p className="mt-3 font-mono text-[12px] leading-5 text-[var(--muted-ink)]">
                  {project.stack.slice(0, 4).join(' · ')}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--divider)] pt-3.5">
                <div className="flex flex-wrap items-center gap-3 text-[13px] font-medium">
                  {project.links.slice(0, 2).map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-9 items-center gap-0.5 text-[var(--link)] hover:text-[var(--link-hover)] hover:underline"
                    >
                      {link.label}
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="tactile inline-flex min-h-9 shrink-0 items-center rounded-[8px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3 py-1 font-sans text-[13px] font-medium text-[var(--ink)] hover:border-[var(--control-border)] hover:bg-[var(--surface-highlight)]"
                >
                  Details
                </button>
              </div>
            </article>
          ))}
        </div>

        <details className="mt-5 pt-1">
          <summary className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 font-sans text-[13px] font-medium text-[var(--secondary)] hover:text-[var(--ink)]">
            <span>Archive &amp; client work ({ARCHIVE_PROJECTS.length + CLIENT_WORK.length})</span>
            <ChevronDown
              aria-hidden="true"
              className="details-chevron h-4 w-4 transition-transform duration-200"
            />
          </summary>

          <div className="mt-3 grid gap-5 lg:grid-cols-[1.45fr_0.55fr]">
            <ul className="divide-y divide-[var(--divider)] rounded-[10px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4">
              {ARCHIVE_PROJECTS.map((item) => (
                <li
                  key={item.url}
                  className="grid gap-1 py-3 sm:grid-cols-[13rem_1fr] sm:items-baseline sm:gap-4"
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-sans text-[14px] font-medium text-[var(--link)] hover:underline"
                  >
                    {item.title}
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                  </a>
                  <span className="text-[14px] text-[var(--secondary)]">{item.summary}</span>
                </li>
              ))}
            </ul>

            <ul className="divide-y divide-[var(--divider)] rounded-[10px] border border-[var(--divider)] bg-[var(--surface-primary)] px-4">
              {CLIENT_WORK.map((item) => (
                <li key={item.name} className="py-3">
                  <p className="font-sans text-[14px] font-medium text-[var(--ink)]">{item.name}</p>
                  <p className="mt-0.5 text-[14px] text-[var(--secondary)]">{item.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>

      <DialogModal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || ''}
        subtitle={selectedProject?.label}
        wide
      >
        {selectedProject && (
          <div className="space-y-4">
            <div>
              <p className="text-[16px] font-medium leading-7 text-[var(--ink)]">
                {selectedProject.tagline}
              </p>
              <p className="mt-1.5 text-[15px] leading-6 text-[var(--secondary)]">
                {selectedProject.summary}
              </p>
              {selectedProject.id === 'quickquit' && quickQuitDownloads !== null && (
                <p className="mt-2 inline-flex items-center gap-1.5 font-mono text-[12px] tabular-nums text-[var(--link)]">
                  <ArrowDownToLine aria-hidden="true" className="h-3.5 w-3.5" />
                  {formatDownloads(quickQuitDownloads)} npm downloads
                </p>
              )}
              {selectedProject.note && (
                <p className="mt-2.5 rounded-[8px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3 py-2 font-mono text-[12px] leading-5 text-[var(--secondary)]">
                  {selectedProject.note}
                </p>
              )}
            </div>

            <ProjectVisual kind={selectedProject.kind} />

            <div className="space-y-2 border-t border-[var(--divider)] pt-3.5 text-[14px] leading-6 text-[var(--secondary)]">
              <p className="text-[var(--ink)]">{selectedProject.technicalChoice}</p>
              <ul className="list-disc space-y-1 pl-5">
                {selectedProject.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <p className="pt-1 font-mono text-[12px] text-[var(--muted-ink)]">
                {selectedProject.stack.join(' · ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--divider)] pt-3.5 text-[14px] font-medium">
              {selectedProject.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    link.primary
                      ? 'tactile inline-flex min-h-10 items-center gap-1.5 rounded-[8px] bg-[var(--action)] px-4 py-2 text-[var(--action-ink)] hover:bg-[var(--action-hover)]'
                      : 'inline-flex min-h-10 items-center gap-1 text-[var(--link)] underline decoration-[var(--link)]/55 underline-offset-4 hover:text-[var(--link-hover)]'
                  }
                >
                  {link.label}
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
                </a>
              ))}
              {selectedProject.extraLinks?.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1 text-[var(--secondary)] hover:text-[var(--ink)] hover:underline"
                >
                  {link.label}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>
        )}
      </DialogModal>
    </section>
  )
}
