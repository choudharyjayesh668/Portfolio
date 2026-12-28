import { ArrowUpRight } from 'lucide-react'
import { SITE } from '@/lib/portfolioData'

/* Avoid repeating LinkedIn & GitHub already featured right above in Contact */
const FOOTER_LINKS = [
  { label: 'LeetCode', href: SITE.links.leetcode },
  { label: 'X', href: SITE.links.x },
  { label: 'Instagram', href: SITE.links.instagram },
]

export default function Footer() {
  return (
    <footer className="border-t border-[var(--divider)] bg-[var(--page)] py-5">
      <div className="section-wrap flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <span className="font-heading text-[20px] font-semibold text-[var(--ink)]">
          {SITE.name}
        </span>

        <nav aria-label="Additional profiles" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] font-medium">
          {FOOTER_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-0.5 text-[var(--secondary)] hover:text-[var(--ink)] hover:underline"
            >
              {link.label}
              <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
            </a>
          ))}
        </nav>

        <p className="font-mono text-[12px] text-[var(--muted-ink)]">© 2026</p>
      </div>
    </footer>
  )
}
