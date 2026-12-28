import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Award } from 'lucide-react'
import { ACHIEVEMENTS_CONFIG } from '@/lib/achievements'
import StatusBadge from '@/components/shared/StatusBadge'

export default function CertificatePage() {
  const { id } = useParams()
  const achievement = ACHIEVEMENTS_CONFIG.find((item) => item.id === id)

  if (!achievement) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--theme-background)] px-6 text-center text-[var(--theme-text)]">
        <h1 className="font-heading text-4xl font-semibold">Record not found</h1>
        <p className="mt-3 max-w-md text-sm text-[var(--theme-muted)]">
          The requested certificate or hackathon entry could not be found.
        </p>
        <Link
          to="/#achievements"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md bg-[var(--theme-accent-fill)] px-5 py-2.5 font-mono text-xs font-medium text-[var(--theme-accent-ink)]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to portfolio
        </Link>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[var(--theme-background)] px-6 py-10 text-[var(--theme-text)] md:px-10 md:py-14">
      <div className="mx-auto max-w-3xl">
        <Link
          to="/#achievements"
          className="inline-flex min-h-10 items-center gap-2 font-mono text-xs text-[var(--theme-muted)] transition-colors hover:text-[var(--theme-accent)]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to hackathons &amp; community
        </Link>

        <article className="mt-8 rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-6 md:p-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-accent)]">
            <Award aria-hidden="true" className="h-6 w-6" />
          </div>

          <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-[var(--theme-accent)]">
            {achievement.issuer}
            {achievement.date ? ` · ${achievement.date}` : ''}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-semibold leading-tight md:text-5xl">
            {achievement.title}
          </h1>

          <p className="mt-5 text-[15px] leading-7 text-[var(--theme-muted)]">
            {achievement.longDescription}
          </p>

          {achievement.teamContributions && (
            <div className="mt-6 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                Team contributions · excluded from personal PR totals
              </p>
              <ul className="mt-3 space-y-3">
                {achievement.teamContributions.map((contrib) => (
                  <li key={contrib.url} className="space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={contrib.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--theme-accent)] hover:underline"
                      >
                        {contrib.label}
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                      </a>
                      <StatusBadge status={contrib.status} />
                    </div>
                    <p className="text-sm text-[var(--theme-muted)]">{contrib.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-2">
            {achievement.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-1 font-mono text-[11px] text-[var(--theme-muted)]"
              >
                {tag}
              </span>
            ))}
          </div>

          {achievement.links?.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3 border-t border-[var(--theme-border)] pt-6">
              {achievement.links.map((link, index) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    index === 0
                      ? 'inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[var(--theme-accent-fill)] px-4 py-2 font-mono text-xs font-medium text-[var(--theme-accent-ink)] hover:bg-[var(--theme-accent-fill-hover)]'
                      : 'inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--theme-border)] bg-[var(--theme-surface)] px-4 py-2 font-mono text-xs text-[var(--theme-text)] hover:border-[var(--theme-accent)] hover:text-[var(--theme-accent)]'
                  }
                >
                  {link.label}
                  <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          )}
        </article>
      </div>
    </main>
  )
}
