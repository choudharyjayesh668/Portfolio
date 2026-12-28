import { EXPERIENCE } from '@/lib/portfolioData'

export default function Experience() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-surface)] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
          <span aria-hidden="true" className="section-rule" />
          <span>Experience</span>
        </p>
        <h2
          id="experience-heading"
          className="mt-2 font-heading text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
        >
          Work history
        </h2>

        <div className="mt-8 divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]">
          {EXPERIENCE.map((item) => (
            <article
              key={`${item.company}-${item.period}`}
              className="grid gap-3 py-7 md:grid-cols-[16rem_1fr] md:gap-10"
            >
              <div>
                <p className="font-mono text-xs text-[var(--theme-accent)]">{item.period}</p>
                <p className="mt-1 text-sm font-medium text-[var(--theme-text)]">{item.company}</p>
              </div>
              <div>
                <h3 className="font-heading text-2xl font-semibold text-[var(--theme-text)] md:text-3xl">
                  {item.role}
                </h3>
                <p className="mt-2.5 max-w-2xl text-sm leading-7 text-[var(--theme-muted)] md:text-[15px]">
                  {item.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
