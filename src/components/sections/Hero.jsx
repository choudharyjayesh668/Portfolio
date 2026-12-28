import { useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Loader2 } from 'lucide-react'
import { SITE } from '@/lib/portfolioData'

function QuickQuitKeycaps() {
  const keys = [
    { symbol: '⌃', label: 'Control', width: 'min-w-[4.5rem] sm:min-w-[5.25rem]' },
    { symbol: '⇧', label: 'Shift', width: 'min-w-[4.25rem] sm:min-w-[5rem]' },
    { symbol: 'Q', label: 'Quit', width: 'min-w-[3.75rem] sm:min-w-[4.25rem]' },
  ]

  return (
    <div
      aria-label="Illustration of the QuickQuit shortcut keys: Control, Shift and Q"
      role="img"
      className="relative overflow-hidden rounded-xl border border-[var(--divider)] bg-[#04202E] p-6 sm:p-8"
    >
      {/* Overlapping seven-colour blue bands (decorative) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-10 -top-10 h-44 w-72 -rotate-12 rounded-full"
          style={{ backgroundColor: '#0A3C55' }}
        />
        <div
          className="absolute -right-8 top-4 h-36 w-64 rotate-6 rounded-full"
          style={{ backgroundColor: '#0F5E83' }}
        />
        <div
          className="absolute -bottom-14 left-12 h-36 w-80 -rotate-6 rounded-full"
          style={{ backgroundColor: '#1786B4' }}
        />
        <div
          className="absolute -bottom-16 -right-10 h-28 w-44 rotate-12 rounded-full opacity-90"
          style={{ backgroundColor: '#4FB3DA' }}
        />
      </div>

      {/* Compact keycap tray */}
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {keys.map((key, index) => (
            <div key={key.label} className="flex items-center gap-2 sm:gap-3">
              <div
                className={`${key.width} flex h-[4.5rem] flex-col items-center justify-center rounded-lg border-2 border-[#4FB3DA] bg-[#04202E] px-2.5 text-[#E1F2FA] shadow-[0_5px_0_#0A3C55] sm:h-20`}
              >
                <span className="font-sans text-xl font-semibold leading-none sm:text-2xl">
                  {key.symbol}
                </span>
                <span className="mt-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#98D5EE]">
                  {key.label}
                </span>
              </div>
              {index < keys.length - 1 && (
                <span aria-hidden="true" className="font-mono text-sm font-medium text-[#E1F2FA]">
                  +
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="rounded bg-[#04202E] px-2.5 py-1 font-mono text-[11px] tracking-wide text-[#98D5EE]">
          QuickQuit · macOS shortcut
        </p>
      </div>
    </div>
  )
}

export default function Hero() {
  const [downloadState, setDownloadState] = useState('idle')
  const [downloadError, setDownloadError] = useState('')
  const resumePath = `${import.meta.env.BASE_URL}${encodeURIComponent(SITE.resumeFilename)}`

  const handleDownloadResume = async (event) => {
    event.preventDefault()
    if (downloadState === 'downloading') return

    setDownloadState('downloading')
    setDownloadError('')
    try {
      const response = await fetch(resumePath)
      const contentType = response.headers.get('content-type') || ''
      if (!response.ok || (!contentType.includes('pdf') && !contentType.includes('octet-stream'))) {
        throw new Error('Résumé PDF could not be verified.')
      }

      const blob = await response.blob()
      const header = await blob.slice(0, 5).text()
      if (!header.startsWith('%PDF-')) {
        throw new Error('Downloaded file is not a valid PDF.')
      }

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
      setDownloadError('Could not download the PDF directly. Opening it in a new tab instead.')
      window.open(resumePath, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative border-b border-[var(--divider)] bg-[var(--page)] pt-28 pb-16 md:pt-32 md:pb-24"
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-6 md:px-10 lg:grid-cols-[1.12fr_0.88fr] lg:items-start lg:gap-14">
        <div className="bg-[var(--page)]">
          <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.16em] text-[var(--secondary)]">
            <span aria-hidden="true" className="section-rule" />
            <span>{SITE.roleLine}</span>
          </p>

          <h1
            id="hero-heading"
            className="mt-4 font-heading text-[clamp(3.25rem,7vw,5.75rem)] font-semibold leading-[0.94] tracking-[-0.03em] text-[var(--ink)]"
          >
            Jayesh <span className="italic text-[var(--link)]">Choudhary</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-[var(--ink)] md:text-lg md:leading-8">
            I build web apps, backend systems and native Mac tools. I’m pursuing my MCA at PES University, and I contribute to open source. My work includes QuickQuit and a merged accessibility fix in Adobe React Spectrum.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
            <a
              href="#projects"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[var(--action)] px-5 py-2.5 font-mono text-xs font-medium tracking-wide text-[var(--action-ink)] transition-colors hover:bg-[var(--action-hover)]"
            >
              View projects
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <a
              href={SITE.links.adobePr}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 font-mono text-xs font-medium tracking-wide text-[var(--link)] underline decoration-[var(--link)] underline-offset-4 transition-colors hover:text-[var(--link-hover)] hover:decoration-[var(--link-hover)]"
            >
              Read my Adobe PR
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <a
              href={resumePath}
              download={SITE.resumeFilename}
              onClick={handleDownloadResume}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 font-mono text-xs tracking-wide text-[var(--secondary)] transition-colors hover:text-[var(--ink)] hover:underline hover:underline-offset-4"
            >
              {downloadState === 'downloading' ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : downloadState === 'downloaded' ? (
                <Check aria-hidden="true" className="h-4 w-4 text-[var(--link)]" />
              ) : (
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              )}
              {downloadState === 'downloading'
                ? 'Preparing PDF…'
                : downloadState === 'downloaded'
                  ? 'Résumé downloaded'
                  : 'Download résumé'}
            </a>
          </div>

          {downloadError && (
            <p role="status" className="mt-3 font-mono text-xs text-[var(--secondary)]">
              {downloadError}
            </p>
          )}
        </div>

        <div className="space-y-8">
          <QuickQuitKeycaps />

          <aside
            aria-label="About and availability"
            className="border-t border-[var(--divider)] bg-[var(--page)] pt-6"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
              About
            </p>
            <div className="mt-3 space-y-3 text-sm leading-6 text-[var(--secondary)] md:text-[15px] md:leading-7">
              <p>
                I like building tools for problems I run into. QuickQuit started with a small frustration at the end of the day. I wanted to close my Mac apps in one go and still get a chance to save my work. With JiluDB, I wanted to understand what happens between writing a document and reading it back after a restart.
              </p>
              <p>
                I’m especially interested in backend engineering, distributed systems and fintech. Away from code, I shoot photos and edit video with PIXELS at PES University.
              </p>
            </div>

            <div className="mt-5 border-t border-[var(--divider)] pt-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
                Availability
              </p>
              <p className="mt-1.5 text-sm leading-6 text-[var(--ink)]">{SITE.availability}</p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
