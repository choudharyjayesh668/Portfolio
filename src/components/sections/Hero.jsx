import { useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Loader2, RotateCcw } from 'lucide-react'
import { SITE } from '@/lib/portfolioData'

const DEMO_APPS = [
  { id: 'chess', name: 'Chess', meta: 'Dock app', action: 'quit' },
  { id: 'textedit', name: 'TextEdit', meta: 'notes.txt (unsaved)', action: 'prompt' },
  { id: 'calculator', name: 'Calculator', meta: 'Keep Open', action: 'keep' },
  { id: 'finder', name: 'Finder', meta: 'System', action: 'system' },
]

function QuickQuitHeroDemo() {
  const [triggered, setTriggered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [saveDecision, setSaveDecision] = useState(null)

  const runShortcut = () => {
    setPressed(true)
    setSaveDecision(null)
    window.setTimeout(() => {
      setPressed(false)
      setTriggered(true)
    }, 150)
  }

  const reset = () => {
    setTriggered(false)
    setSaveDecision(null)
  }

  return (
    <div
      className="editorial-card rise-in overflow-hidden"
      style={{ '--stagger': 2 }}
      aria-label="Interactive QuickQuit macOS simulation"
    >
      {/* macOS-inspired window chrome */}
      <div className="flex items-center justify-between border-b border-[var(--divider)] bg-[var(--surface-secondary)] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#E5685F]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E9B949]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#5BB86F]" />
        </div>
        <span className="font-mono text-[12px] text-[var(--muted-ink)]">QuickQuit</span>
        <span className="font-mono text-[12px] text-[var(--muted-ink)]">Demo</span>
      </div>

      {/* Realistic tactile shortcut keys */}
      <div className="border-b border-[var(--divider)] bg-[var(--surface-highlight)] px-4 py-4">
        <div className="flex items-center justify-center gap-2 sm:gap-2.5">
          {[
            { symbol: '⌃', label: 'Control', w: 'min-w-[4.5rem]' },
            { symbol: '⇧', label: 'Shift', w: 'min-w-[4rem]' },
            { symbol: 'Q', label: 'Quit', w: 'min-w-[3.5rem]' },
          ].map((key, index) => (
            <div key={key.label} className="flex items-center gap-2 sm:gap-2.5">
              <div
                className={`${key.w} flex h-14 flex-col items-center justify-center rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] px-2 text-[var(--ink)] shadow-[0_3px_0_var(--divider)] transition-transform duration-150 ${
                  pressed ? 'translate-y-[2px] shadow-none' : ''
                }`}
              >
                <span className="font-sans text-[17px] font-semibold leading-none">{key.symbol}</span>
                <span className="mt-1 font-mono text-[11px] leading-none text-[var(--muted-ink)]">
                  {key.label}
                </span>
              </div>
              {index < 2 && (
                <span aria-hidden="true" className="font-mono text-[12px] text-[var(--muted-ink)]">
                  +
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Live simulated app rows */}
      <div className="px-4 py-3">
        <ul className="divide-y divide-[var(--divider)]">
          {DEMO_APPS.map((app) => {
            let status = 'Running'
            let badgeColor = 'text-[var(--muted-ink)]'

            if (triggered) {
              if (app.action === 'quit') {
                status = 'Quit'
                badgeColor = 'text-[var(--status-open-fg)]'
              } else if (app.action === 'keep' || app.action === 'system') {
                status = 'Kept open'
                badgeColor = 'text-[var(--accent)]'
              } else if (app.action === 'prompt') {
                status =
                  saveDecision === 'saved'
                    ? 'Saved & quit'
                    : saveDecision === 'discarded'
                      ? 'Closed'
                      : saveDecision === 'cancelled'
                        ? 'Kept open'
                        : 'Save prompt'
                badgeColor =
                  saveDecision === 'saved' || saveDecision === 'discarded'
                    ? 'text-[var(--status-open-fg)]'
                    : 'text-[var(--status-merged-fg)]'
              }
            }

            return (
              <li key={app.id} className="py-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[14px] font-medium text-[var(--ink)]">{app.name}</span>
                    <span className="ml-2 font-mono text-[12px] text-[var(--muted-ink)]">
                      {app.meta}
                    </span>
                  </div>
                  <span className={`shrink-0 font-mono text-[12px] font-medium ${badgeColor}`}>
                    {status}
                  </span>
                </div>

                {triggered && app.action === 'prompt' && !saveDecision && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-[8px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3 py-1.5">
                    <span className="text-[12px] text-[var(--ink)]">Save changes?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSaveDecision('discarded')}
                        className="rounded-[6px] border border-[var(--divider)] bg-[var(--surface-primary)] px-2 py-0.5 font-mono text-[12px] text-[var(--secondary)] hover:text-[var(--ink)]"
                      >
                        Don’t save
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaveDecision('cancelled')}
                        className="rounded-[6px] border border-[var(--divider)] bg-[var(--surface-primary)] px-2 py-0.5 font-mono text-[12px] text-[var(--secondary)] hover:text-[var(--ink)]"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setSaveDecision('saved')}
                        className="rounded-[6px] bg-[var(--action)] px-2.5 py-0.5 font-mono text-[12px] font-medium text-[var(--action-ink)]"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--divider)] pt-3">
          <button
            type="button"
            onClick={runShortcut}
            className="tactile inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[var(--action)] px-3.5 py-2 font-sans text-[13px] font-medium text-[var(--action-ink)] hover:bg-[var(--action-hover)]"
          >
            Try shortcut
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="Reset QuickQuit demo"
            className="tactile inline-flex min-h-10 items-center gap-1.5 rounded-[8px] border border-[var(--divider)] bg-[var(--surface-primary)] px-3 py-2 font-sans text-[13px] font-medium text-[var(--secondary)] hover:border-[var(--control-border)] hover:text-[var(--ink)]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  const [downloadState, setDownloadState] = useState('idle')
  const resumePath = `${import.meta.env.BASE_URL}${encodeURIComponent(SITE.resumeFilename)}`

  const handleDownloadResume = async (event) => {
    event.preventDefault()
    if (downloadState === 'downloading') return
    setDownloadState('downloading')
    try {
      const response = await fetch(resumePath)
      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || (!contentType.includes('pdf') && !contentType.includes('octet-stream'))) {
        throw new Error('PDF unavailable')
      }
      const blob = await response.blob()
      const header = await blob.slice(0, 5).text()
      if (!header.startsWith('%PDF-')) throw new Error('Invalid PDF')
      const blobUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = blobUrl
      link.download = SITE.resumeFilename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(blobUrl)
      setDownloadState('downloaded')
      window.setTimeout(() => setDownloadState('idle'), 2400)
    } catch {
      setDownloadState('idle')
      window.open(resumePath, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="border-b border-[var(--divider)] bg-[var(--page)] pt-[88px] pb-9 md:pt-[100px] md:pb-12"
    >
      <div className="section-wrap grid gap-8 lg:grid-cols-[1.22fr_0.98fr] lg:items-center lg:gap-12">
        <div className="rise-in" style={{ '--stagger': 0 }}>
          <p className="font-mono text-[12px] tracking-[0.08em] text-[var(--muted-ink)]">
            BENGALURU, INDIA
          </p>

          <h1
            id="hero-heading"
            className="mt-2.5 font-heading text-[clamp(2.75rem,6vw,5.15rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-[var(--ink)]"
          >
            Jayesh <span className="italic text-[var(--accent)]">Choudhary</span>
          </h1>

          <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.6] text-[var(--secondary)] md:text-[17px]">
            I’m an MCA student at PES University building web applications, backend systems and native macOS tools. I contribute to open-source projects including Adobe React Spectrum.
          </p>

          {/* Actions: full-width primary on mobile, side-by-side secondary below */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href="#projects"
              className="tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[var(--action)] px-5 py-2.5 font-sans text-[14px] font-medium text-[var(--action-ink)] hover:bg-[var(--action-hover)] sm:w-auto"
            >
              View projects
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-4">
              <a
                href={resumePath}
                download={SITE.resumeFilename}
                onClick={handleDownloadResume}
                className="tactile inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] px-4 py-2.5 font-sans text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--surface-secondary)]"
              >
                {downloadState === 'downloading' ? (
                  <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
                ) : downloadState === 'downloaded' ? (
                  <Check aria-hidden="true" className="h-4 w-4 text-[var(--status-open-fg)]" />
                ) : (
                  <ArrowDown aria-hidden="true" className="h-4 w-4" />
                )}
                {downloadState === 'downloaded' ? (
                  'Downloaded'
                ) : (
                  <>
                    <span className="whitespace-nowrap sm:hidden">Résumé</span>
                    <span className="hidden whitespace-nowrap sm:inline">Download résumé</span>
                  </>
                )}
              </a>

              <a
                href={SITE.links.adobePr}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-1 font-sans text-[14px] font-medium text-[var(--link)] underline decoration-[var(--link)]/60 underline-offset-4 hover:text-[var(--link-hover)] hover:decoration-[var(--link-hover)]"
              >
                Adobe PR #11126
                <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </div>

          <p className="mt-5 flex items-center gap-2.5 text-[14px] text-[var(--muted-ink)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--status-open-fg)]"
            />
            <span>Open to software engineering internships and entry-level opportunities.</span>
          </p>
        </div>

        <QuickQuitHeroDemo />
      </div>
    </section>
  )
}
