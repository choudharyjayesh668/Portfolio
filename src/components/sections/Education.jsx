import { EDUCATION } from '@/lib/portfolioData'

export default function Education() {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-background)] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
          <span aria-hidden="true" className="section-rule" />
          <span>Education</span>
        </p>
        <h2
          id="education-heading"
          className="mt-2 font-heading text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
        >
          Degrees
        </h2>

        <ol className="mt-8 grid gap-6 md:grid-cols-2">
          {EDUCATION.map((item) => (
            <li
              key={item.degree}
              className="flex flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                <span className="text-[var(--theme-muted)]">{item.period}</span>
                <span
                  className={
                    item.current
                      ? 'rounded-full border border-[var(--theme-status-merged-border)] bg-[var(--theme-status-merged-bg)] px-2.5 py-0.5 text-[var(--theme-status-merged-fg)]'
                      : 'rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-0.5 text-[var(--theme-muted)]'
                  }
                >
                  {item.status}
                </span>
              </div>
              <div className="mt-5">
                <h3 className="font-heading text-2xl font-semibold text-[var(--theme-text)] md:text-3xl">
                  {item.degree}
                </h3>
                <p className="mt-2 text-sm text-[var(--theme-muted)]">{item.institution}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
