import { ArrowUpRight } from 'lucide-react'
import { SITE } from '@/lib/portfolioData'

const FOOTER_LINKS = [
  { label: 'GitHub', href: SITE.links.github },
  { label: 'LinkedIn', href: SITE.links.linkedin },
  { label: 'LeetCode', href: SITE.links.leetcode },
  { label: 'X', href: SITE.links.x },
  { label: 'Instagram', href: SITE.links.instagram },
]

export default function Footer() {
  return (
    <footer className="border-t border-[var(--theme-border)] bg-[var(--theme-background)] py-12">
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-8 border-b border-[var(--theme-border)] pb-8 sm:flex-row sm:items-end">
          <div>
            <span className="block font-heading text-4xl font-semibold tracking-tight text-[var(--theme-text)] md:text-5xl">
              {SITE.name}
            </span>
            <p className="mt-2 font-mono text-xs text-[var(--theme-muted)]">{SITE.roleLine}</p>
          </div>

          <nav aria-label="Footer links" className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center gap-1 text-[var(--theme-muted)] transition-colors hover:text-[var(--theme-accent)]"
              >
                {link.label}
                <ArrowUpRight aria-hidden="true" className="h-3 w-3" />
              </a>
            ))}
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-2 font-mono text-[11px] text-[var(--theme-muted)] sm:flex-row sm:items-center">
          <p>Built with React, Vite and Tailwind CSS.</p>
          <p>© 2026 {SITE.name}</p>
        </div>
      </div>
    </footer>
  )
}
