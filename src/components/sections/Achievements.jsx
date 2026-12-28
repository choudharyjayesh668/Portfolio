import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { EventMark } from '@/components/shared/BrandMarks'

const ROWS = [
  {
    id: 'machzero-2026',
    event: 'MachZero 2026',
    achievement: '2nd place · ₹20,000 team prize',
    role: 'Team lead, CHACHA',
  },
  {
    id: 'zerohour-hackathon',
    event: 'ZEROHOUR',
    achievement: '2nd place · state-level',
    role: 'Team lead',
  },
  {
    id: 'yugaantar-devforge',
    event: 'Yugaantar DevForge',
    achievement: 'Top 8 of 130 teams',
    role: 'Team member',
  },
  {
    id: 'pixels-community',
    event: 'PIXELS · PES University',
    achievement: 'Photography club',
    role: 'Member & video editor',
  },
]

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

        <div className="mt-6 overflow-hidden rounded-[14px] border border-[var(--divider)] bg-[var(--surface-primary)]">
          <div
            aria-hidden="true"
            className="hidden grid-cols-[1.2fr_1.15fr_0.9fr_auto] gap-4 border-b border-[var(--divider)] bg-[var(--surface-secondary)] px-5 py-2.5 font-mono text-[12px] text-[var(--muted-ink)] md:grid"
          >
            <span>Event</span>
            <span>Achievement</span>
            <span>Role</span>
            <span>Details</span>
          </div>

          <ul className="divide-y divide-[var(--divider)]">
            {ROWS.map((row) => (
              <li key={row.id}>
                <Link
                  to={`/certificate/${row.id}`}
                  className="group grid gap-2 px-4 py-3.5 transition-colors hover:bg-[var(--surface-secondary)] md:grid-cols-[1.2fr_1.15fr_0.9fr_auto] md:items-center md:gap-4 md:px-5"
                >
                  <span className="flex items-center gap-3">
                    <EventMark id={row.id} />
                    <span className="font-heading text-[22px] font-semibold leading-tight text-[var(--ink)] group-hover:text-[var(--accent)]">
                      {row.event}
                    </span>
                  </span>

                  <span className="pl-11 text-[15px] font-semibold text-[var(--ink)] md:pl-0">
                    {row.achievement}
                  </span>

                  <span className="pl-11 font-sans text-[14px] text-[var(--secondary)] md:pl-0">
                    {row.role}
                  </span>

                  <span className="inline-flex items-center gap-1 pl-11 font-sans text-[13px] font-medium text-[var(--link)] md:justify-self-end md:pl-0">
                    <span>View</span>
                    <ArrowRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
