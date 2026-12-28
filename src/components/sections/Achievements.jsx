import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { ACHIEVEMENTS_CONFIG } from '@/lib/achievements'
import StatusBadge from '@/components/shared/StatusBadge'

export default function Achievements() {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-background)] py-16 md:py-24"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
          <span aria-hidden="true" className="section-rule" />
          <span>Hackathons &amp; community</span>
        </p>
        <h2
          id="achievements-heading"
          className="mt-2 font-heading text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
        >
          Teams, events and clubs
        </h2>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {ACHIEVEMENTS_CONFIG.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-6 transition-colors hover:border-[var(--theme-accent)]/60"
            >
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--theme-accent)]">
                  {item.issuer}
                </p>
                <h3 className="mt-2 font-heading text-2xl font-semibold text-[var(--theme-text)] md:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-[var(--theme-muted)] md:text-[15px]">
                  {item.description}
                </p>

                {item.teamContributions && (
                  <div className="mt-4 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
                      Team contributions · excluded from personal PR totals
                    </p>
                    <ul className="mt-2.5 space-y-2.5">
                      {item.teamContributions.map((contrib) => (
                        <li key={contrib.url} className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <a
                              href={contrib.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[var(--theme-accent)] hover:underline"
                            >
                              {contrib.label}
                              <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                            </a>
                            <StatusBadge status={contrib.status} />
                          </div>
                          <p className="text-xs leading-5 text-[var(--theme-muted)]">
                            {contrib.summary}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--theme-border)] pt-4 font-mono text-xs">
                {item.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1 text-[var(--theme-text)] underline decoration-[var(--theme-border)] underline-offset-4 transition-colors hover:text-[var(--theme-accent)] hover:decoration-[var(--theme-accent)]"
                  >
                    {link.label}
                    <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                  </a>
                ))}
                <Link
                  to={`/certificate/${item.id}`}
                  className="ml-auto inline-flex min-h-9 items-center text-[var(--theme-accent)] hover:underline"
                >
                  Details →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
