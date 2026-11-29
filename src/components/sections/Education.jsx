import { GraduationCap } from 'lucide-react'

const degrees = [
  {
    name: 'Master of Computer Applications (MCA)',
    institution: 'PES University, Bangalore',
    status: 'In progress · 2026–2028',
    current: true,
  },
  {
    name: 'Bachelor of Computer Applications (BCA)',
    institution: 'OM SAI Degree College · Bangalore University',
    status: 'Completed · June 2026',
    current: false,
  },
]

export default function Education() {
  return (
    <section id="education" aria-labelledby="education-heading" className="scroll-mt-24 bg-[var(--theme-surface)] px-6 py-12 md:px-12 md:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 border-b border-[var(--theme-border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 font-['var(--font-dm-mono)'] text-xs uppercase tracking-[.2em] text-[var(--theme-accent)]">Academic Foundation</p>
            <h2 id="education-heading" className="font-['var(--font-cormorant)'] text-4xl font-semibold text-[var(--theme-text)] md:text-5xl">Education &amp; Qualifications</h2>
          </div>
          <span className="w-fit border border-[var(--theme-border)] bg-[var(--theme-background)] px-3 py-1.5 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)]">Computer Applications</span>
        </div>

        <ol className="grid gap-5 md:grid-cols-2">
          {degrees.map((degree) => (
            <li key={degree.name} className="flex min-h-56 flex-col justify-between rounded-xl border border-[var(--theme-border)] bg-[var(--theme-background)]/80 p-6 transition-colors hover:border-[#CBA35C]/50 md:p-8">
              <div className="mb-8 flex items-start justify-between gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#CBA35C]/30 bg-[#CBA35C]/10 text-[var(--theme-accent)]">
                  <GraduationCap aria-hidden="true" className="h-6 w-6" />
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)] px-3 py-1.5 font-['var(--font-dm-mono)'] text-[10px] text-[var(--theme-muted)]">
                  <span aria-hidden="true" className={`h-2 w-2 rounded-full ${degree.current ? 'bg-emerald-500' : 'bg-[#CBA35C]'}`} />
                  {degree.status}
                </span>
              </div>
              <div>
                <h3 className="font-['var(--font-cormorant)'] text-2xl font-bold leading-tight text-[var(--theme-text)] md:text-3xl">{degree.name}</h3>
                <p className="mt-3 font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-accent)]">{degree.institution}</p>
              </div>
            </li>
          ))}
        </ol>

      </div>
    </section>
  )
}
