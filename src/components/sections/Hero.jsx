import { useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Loader2 } from 'lucide-react'
import { SITE } from '@/lib/portfolioData'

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
      className="border-b border-[var(--divider)] bg-[var(--page)] pt-[88px] pb-10 md:pt-[104px] md:pb-14"
    >
      <div className="section-wrap grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end lg:gap-12">
        <div className="rise-in" style={{ '--stagger': 0 }}>
          <p className="font-mono text-[12px] tracking-[0.08em] text-[var(--muted-ink)]">
            BENGALURU, INDIA
          </p>

          <h1
            id="hero-heading"
            className="mt-2.5 font-heading text-[clamp(2.85rem,6vw,5.25rem)] font-semibold leading-[1.02] tracking-[-0.025em] text-[var(--ink)]"
          >
            Jayesh <span className="italic text-[var(--accent)]">Choudhary</span>
          </h1>

          <p className="mt-4 max-w-[56ch] text-[16px] leading-[1.6] text-[var(--secondary)] md:text-[18px]">
            I’m an MCA student at PES University building web applications, backend systems and native macOS tools. I contribute to open-source projects including Adobe React Spectrum.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#projects"
              className="tactile inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[var(--action)] px-5 py-2.5 font-sans text-[14px] font-medium text-[var(--action-ink)] hover:bg-[var(--action-hover)] sm:w-auto"
            >
              View projects
              <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
            </a>

            <a
              href={resumePath}
              download={SITE.resumeFilename}
              onClick={handleDownloadResume}
              className="tactile inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-[8px] border border-[var(--control-border)] bg-[var(--surface-primary)] px-5 py-2.5 font-sans text-[14px] font-medium text-[var(--ink)] hover:bg-[var(--surface-secondary)] sm:w-auto"
            >
              {downloadState === 'downloading' ? (
                <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
              ) : downloadState === 'downloaded' ? (
                <Check aria-hidden="true" className="h-4 w-4 text-[var(--status-open-fg)]" />
              ) : (
                <ArrowDown aria-hidden="true" className="h-4 w-4" />
              )}
              <span>{downloadState === 'downloaded' ? 'Downloaded' : 'Download résumé'}</span>
            </a>
          </div>
        </div>

        <aside
          aria-label="About"
          className="rise-in border-t border-[var(--divider)] pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0"
          style={{ '--stagger': 1 }}
        >
          <p className="font-mono text-[12px] text-[var(--muted-ink)]">About</p>
          <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--secondary)]">
            {SITE.about}
          </p>
        </aside>
      </div>
    </section>
  )
}
