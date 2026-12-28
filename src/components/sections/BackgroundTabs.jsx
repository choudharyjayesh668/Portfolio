import { EDUCATION, EXPERIENCE } from '@/lib/portfolioData'

export default function BackgroundTabs() {
  return (
    <section
      id="experience"
      aria-labelledby="background-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--surface-secondary)]"
    >
      <span id="education" className="scroll-mt-[68px]" aria-hidden="true" />

      <div className="section-wrap">
        <h2 id="background-heading" className="section-heading">
          Background
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Left card — Experience */}
          <article
            aria-labelledby="experience-card-heading"
            className="editorial-card flex h-full flex-col p-5 md:p-6"
          >
            <h3
              id="experience-card-heading"
              className="border-b border-[var(--divider)] pb-3 font-heading text-[26px] font-semibold leading-tight text-[var(--ink)]"
            >
              Experience
            </h3>

            <div className="divide-y divide-[var(--divider)]">
              {EXPERIENCE.map((item) => (
                <div key={`${item.company}-${item.period}`} className="py-4 last:pb-0">
                  <p className="font-mono text-[12px] text-[var(--muted-ink)]">{item.period}</p>
                  <h4 className="mt-1 font-sans text-[16px] font-semibold text-[var(--ink)]">
                    {item.role}
                  </h4>
                  <p className="text-[14px] font-medium text-[var(--accent)]">{item.company}</p>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[var(--secondary)]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </article>

          {/* Right card — Education */}
          <article
            aria-labelledby="education-card-heading"
            className="editorial-card flex h-full flex-col p-5 md:p-6"
          >
            <h3
              id="education-card-heading"
              className="border-b border-[var(--divider)] pb-3 font-heading text-[26px] font-semibold leading-tight text-[var(--ink)]"
            >
              Education
            </h3>

            <div className="divide-y divide-[var(--divider)]">
              {EDUCATION.map((item) => (
                <div key={item.degree} className="py-4 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[12px] text-[var(--muted-ink)]">
                      {item.period}
                    </span>
                    <span
                      className={`rounded-[6px] border px-2 py-0.5 font-mono text-[12px] font-medium ${
                        item.current
                          ? 'border-[var(--status-open-border)] bg-[var(--status-open-bg)] text-[var(--status-open-fg)]'
                          : 'border-[var(--status-draft-border)] bg-[var(--status-draft-bg)] text-[var(--status-draft-fg)]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-sans text-[16px] font-semibold text-[var(--ink)]">
                    {item.degree}
                  </h4>
                  <p
                    className={`text-[14px] ${
                      item.current ? 'font-medium text-[var(--accent)]' : 'text-[var(--secondary)]'
                    }`}
                  >
                    {item.institution}
                  </p>
                  <p className="mt-0.5 text-[14px] text-[var(--muted-ink)]">{item.sub}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
