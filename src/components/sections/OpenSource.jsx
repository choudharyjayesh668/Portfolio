import { ArrowUpRight, ChevronDown } from 'lucide-react'
import StatusBadge from '@/components/shared/StatusBadge'
import {
  FEATURED_OPEN_SOURCE,
  OPEN_SOURCE_ACTIVE,
  OPEN_SOURCE_ARCHIVE,
  OPEN_SOURCE_COLLABORATIONS,
  SITE,
  SNAPSHOT_DATE,
} from '@/lib/portfolioData'

function ContextProviderDiagram() {
  return (
    <div
      aria-label="Diagram comparing label context placement before and after the React Spectrum fix"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1"
    >
      <div className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-background)] p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-muted)]">
          Before · label outside context
        </p>
        <div className="mt-3 space-y-1.5 font-mono text-xs">
          <div className="rounded border border-dashed border-[var(--theme-border)] px-2.5 py-1.5 text-[var(--theme-muted)]">
            &lt;Label /&gt; <span className="text-[11px]">← no accessible name</span>
          </div>
          <div className="rounded border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1.5 text-[var(--theme-text)]">
            &lt;ContextProvider&gt;
            <div className="mt-1 pl-3 text-[var(--theme-muted)]">&lt;CustomInput /&gt;</div>
            &lt;/ContextProvider&gt;
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-[var(--control-border)] bg-[var(--page)] p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--link)]">
          After · provider wraps root
        </p>
        <div className="mt-3 font-mono text-xs">
          <div className="rounded border border-[var(--theme-status-merged-border)] bg-[var(--theme-status-merged-bg)] px-2.5 py-2 text-[var(--theme-status-merged-fg)]">
            &lt;ContextProvider&gt;
            <div className="mt-1.5 space-y-1 border-l border-[#98D5EE] pl-3">
              <div>&lt;Label /&gt; <span className="text-[11px] text-[#98D5EE]">← linked</span></div>
              <div>&lt;CustomInput /&gt;</div>
            </div>
            <div className="mt-1.5">&lt;/ContextProvider&gt;</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function FeaturedOpenSource() {
  const item = FEATURED_OPEN_SOURCE

  return (
    <section
      id="open-source"
      aria-labelledby="open-source-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-surface)] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
              <span aria-hidden="true" className="section-rule" />
              <span>Featured open source · {item.repo}</span>
            </p>
            <h2
              id="open-source-heading"
              className="mt-2 font-heading text-[clamp(2.1rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
            >
              {item.title}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={item.status} />
            <span className="font-mono text-[11px] text-[var(--theme-muted)]">
              As of {SNAPSHOT_DATE}
            </span>
          </div>
        </div>

        <article className="mt-8 grid gap-8 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-6 md:p-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-start">
          <div className="space-y-4">
            <p className="text-[15px] leading-7 text-[var(--theme-text)]">{item.problem}</p>
            <p className="text-[15px] leading-7 text-[var(--theme-muted)]">{item.solution}</p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--theme-border)] pt-5 font-mono text-xs">
              <a
                href={item.prUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[var(--theme-accent)] underline decoration-[var(--theme-accent)]/40 underline-offset-4 transition-colors hover:decoration-[var(--theme-accent)]"
              >
                Read the merged change {item.prLabel}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
              <a
                href={item.issueUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 text-[var(--theme-muted)] transition-colors hover:text-[var(--theme-text)]"
              >
                Original issue {item.issueLabel}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
              </a>
            </div>

            <p className="font-mono text-xs text-[var(--theme-muted)]">
              {item.stack.join(' · ')}
            </p>
          </div>

          <ContextProviderDiagram />
        </article>
      </div>
    </section>
  )
}

function ContributionRow({ item }) {
  return (
    <div className="border-b border-[var(--theme-border)] py-5 last:border-b-0">
      <div className="grid gap-3 md:grid-cols-[14rem_1fr_auto] md:items-start md:gap-6">
        <div className="flex flex-wrap items-baseline gap-2 md:flex-col md:gap-1">
          <span className="font-heading text-xl font-semibold text-[var(--theme-text)]">
            {item.repo}
          </span>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-xs text-[var(--theme-accent)] hover:underline"
          >
            {item.prLabel}
            <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
          </a>
        </div>

        <div>
          <p className="text-sm leading-6 text-[var(--theme-muted)] md:text-[15px]">{item.summary}</p>
          {item.localEvidence && (
            <details className="mt-2.5 group">
              <summary className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-xs text-[var(--theme-text)] transition-colors hover:text-[var(--theme-accent)]">
                Technical &amp; local test details
                <ChevronDown
                  aria-hidden="true"
                  className="details-chevron h-3.5 w-3.5 transition-transform duration-200"
                />
              </summary>
              <p className="mt-2 rounded-md border border-[var(--divider)] bg-[var(--page)] px-3.5 py-2.5 text-xs leading-5 text-[var(--secondary)]">
                {item.localEvidence}
              </p>
            </details>
          )}
        </div>

        <div className="md:justify-self-end">
          <StatusBadge status={item.status} />
        </div>
      </div>
    </div>
  )
}

export function OtherContributions() {
  return (
    <section
      id="contributions"
      aria-labelledby="contributions-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-surface)] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
              <span aria-hidden="true" className="section-rule" />
              <span>Open source</span>
            </p>
            <h2
              id="contributions-heading"
              className="mt-2 font-heading text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
            >
              Other work I authored
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[var(--theme-muted)]">
            Statuses as of {SNAPSHOT_DATE}
          </span>
        </div>

        <div className="mt-8 border-t border-[var(--divider)]">
          <p className="border-b border-[var(--divider)] py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--secondary)]">
            Active work
          </p>
          {OPEN_SOURCE_ACTIVE.map((item) => (
            <ContributionRow key={item.id} item={item} />
          ))}
        </div>

        <div className="mt-8 border-t border-[var(--divider)]">
          <p className="border-b border-[var(--divider)] py-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--secondary)]">
            Student collaborations
          </p>
          {OPEN_SOURCE_COLLABORATIONS.map((item) => (
            <ContributionRow key={item.id} item={item} />
          ))}
        </div>

        <details className="mt-6 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-card)] px-5 py-4 md:px-7">
          <summary className="flex cursor-pointer items-center justify-between gap-4 font-mono text-xs font-medium uppercase tracking-[0.12em] text-[var(--theme-text)] hover:text-[var(--theme-accent)]">
            <span>More on GitHub · reproductions, proposals &amp; closed PRs</span>
            <ChevronDown
              aria-hidden="true"
              className="details-chevron h-4 w-4 shrink-0 transition-transform duration-200"
            />
          </summary>

          <div className="mt-4 divide-y divide-[var(--theme-border)] border-t border-[var(--theme-border)]">
            {OPEN_SOURCE_ARCHIVE.map((item) => (
              <div
                key={item.id}
                className="grid gap-2 py-4 md:grid-cols-[16rem_1fr_auto] md:items-start md:gap-6"
              >
                <div className="flex flex-col gap-1 font-mono text-xs">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--theme-accent)] hover:underline"
                  >
                    {item.label}
                    <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                  </a>
                  {item.secondaryUrl && (
                    <a
                      href={item.secondaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--theme-muted)] hover:text-[var(--theme-text)] hover:underline"
                    >
                      {item.secondaryLabel}
                      <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <p className="text-sm leading-6 text-[var(--theme-muted)]">{item.summary}</p>
                <div className="md:justify-self-end">
                  <StatusBadge status={item.status} />
                </div>
              </div>
            ))}
          </div>

          <p className="mt-2 border-t border-[var(--theme-border)] pt-4 font-mono text-xs text-[var(--theme-muted)]">
            Additional discussion history:{' '}
            <a
              href={SITE.links.externalComments}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--theme-accent)] hover:underline"
            >
              public issue comments outside my repositories ↗
            </a>
          </p>
        </details>
      </div>
    </section>
  )
}
