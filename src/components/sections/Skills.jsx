import { SKILL_GROUPS } from '@/lib/portfolioData'

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-surface)] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
          <span aria-hidden="true" className="section-rule" />
          <span>Skills</span>
        </p>
        <h2
          id="skills-heading"
          className="mt-2 font-heading text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
        >
          Tools I work with
        </h2>

        <dl className="mt-8 divide-y divide-[var(--theme-border)] border-y border-[var(--theme-border)]">
          {SKILL_GROUPS.map(({ group, items }) => (
            <div
              key={group}
              className="grid gap-1.5 py-4 sm:grid-cols-[14rem_1fr] sm:items-baseline sm:gap-8"
            >
              <dt className="font-mono text-xs font-medium uppercase tracking-[0.1em] text-[var(--theme-text)]">
                {group}
              </dt>
              <dd className="text-sm leading-6 text-[var(--theme-muted)] md:text-[15px]">{items}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
