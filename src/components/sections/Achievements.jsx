import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ACHIEVEMENTS_CONFIG } from '@/lib/achievements'
import { EventMark } from '@/components/shared/BrandMarks'

export default function Achievements() {
  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--page)]"
    >
      <div className="section-wrap">
        <h2 id="achievements-heading" className="section-heading">
          Hackathons &amp; community
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS_CONFIG.map((item) => (
            <Link
              key={item.id}
              to={`/certificate/${item.id}`}
              className="editorial-card editorial-card-hover group flex h-full flex-col p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <EventMark id={item.id} />
                {item.date && (
                  <span className="font-mono text-[12px] text-[var(--muted-ink)]">
                    {item.date}
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-1 flex-col">
                <h3 className="font-heading text-[24px] font-semibold leading-tight text-[var(--ink)] group-hover:text-[var(--accent)]">
                  {item.title}
                </h3>

                <p className="mt-2 font-sans text-[15px] font-semibold text-[var(--accent)]">
                  {item.achievement}
                </p>

                <p className="mt-1 text-[14px] leading-5 text-[var(--secondary)]">
                  {item.issuer}
                </p>

                <p className="mt-2 font-mono text-[12px] text-[var(--muted-ink)]">
                  {item.role}
                </p>

                <p className="mt-2 text-[13px] leading-5 text-[var(--secondary)]">
                  {item.summary}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1 border-t border-[var(--divider)] pt-3 font-sans text-[13px] font-medium text-[var(--link)]">
                <span>Details</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
