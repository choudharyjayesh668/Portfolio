import { useEffect, useRef } from 'react'
import { CheckCircle } from 'lucide-react'
import { gsap } from '@/lib/gsap'
const EXPERIENCE_CONFIG = [
  {
    company: 'Glowish Technologies LLP',
    role: 'Software Developer Intern',
    period: 'February 2026 – August 2026',
    highlights: ['Worked with Java, Spring Boot, React.js, and PostgreSQL to develop and maintain application features.', 'Contributed to backend development and frontend integration across the application.', 'Built and integrated RESTful APIs using Spring Boot to support application functionality.', 'Worked with PostgreSQL queries and database operations to integrate data with backend services.'],
  },
  {
    company: 'Freelance',
    role: 'Freelance Software Developer',
    period: 'October 2025 – January 2026',
    highlights: ['Developed a web-based billing and business management application with a React.js frontend and SQL database.', 'Integrated UPI payments using custom QR codes, with payment amounts dynamically linked to the final bill total.', 'Implemented PDF generation for payment receipts, quotations, and invoices.'],
  },
]

export default function Experience() {
  const sectionRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.experience-entry', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.2, ease: 'power3.out', scrollTrigger: { trigger: '.experience-entry', start: 'top 80%', toggleActions: 'play none none none' } })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id="experience" ref={sectionRef} className="relative scroll-mt-24 py-12 px-6 md:py-14 md:px-12 bg-[var(--theme-background)] overflow-hidden">
      <div className="relative z-10 max-w-6xl mx-auto">
        <span className="font-['var(--font-dm-mono)'] text-[10px] uppercase tracking-[.2em] text-[var(--theme-accent)] mb-4 block">004 / Professional Journey</span>
        <h2 className="font-['var(--font-cormorant)'] text-[clamp(32px,5vw,48px)] font-bold leading-[1.1] tracking-tight text-[var(--theme-text)] mb-8">Experience</h2>
        <div className="relative pl-8">
          <div className="absolute left-0 top-0 bottom-0 w-px bg-[var(--theme-border)]" />
          <div className="space-y-8">
            {EXPERIENCE_CONFIG.map((item) => (
              <article key={item.company} className="experience-entry relative bg-gradient-to-br from-[var(--theme-surface)] to-[var(--theme-surface-hover)] border border-[var(--theme-border)] rounded-2xl p-6 md:p-8">
                <div className="absolute -left-[41px] top-8 w-4 h-4 bg-[var(--theme-background)] border-2 border-[#CBA35C] rounded-full" />
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-4 border-b border-[var(--theme-border)]">
                  <div><h3 className="font-['var(--font-cormorant)'] text-2xl font-bold text-[var(--theme-text)]">{item.role}</h3><p className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-accent)] uppercase tracking-wider mt-1">{item.company}</p></div>
                  <span className="font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] px-3 py-1 bg-[var(--theme-background)] rounded-full border border-[var(--theme-border)] self-start sm:self-auto">{item.period}</span>
                </div>
                <ul className="space-y-2.5">{item.highlights.map((highlight) => <li key={highlight} className="flex items-start gap-2.5 text-sm font-['var(--font-inter)'] text-[var(--theme-muted)]"><CheckCircle className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-0.5" /><span>{highlight}</span></li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
