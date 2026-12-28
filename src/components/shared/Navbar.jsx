import { useEffect, useRef, useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { SITE } from '@/lib/portfolioData'

const NAV_LINKS = [
  { label: 'Open Source', href: '#open-source' },
  { label: 'Projects', href: '#projects' },
  { label: 'Hackathons', href: '#achievements' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme')
    if (attr === 'light' || attr === 'dark') return attr
  }
  try {
    const saved = localStorage.getItem('portfolio-theme')
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Storage may be unavailable.
  }
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: light)').matches) {
    return 'light'
  }
  return 'dark'
}

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark'
  const Icon = isDark ? Sun : Moon
  const nextTheme = isDark ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={isDark}
      title={`Switch to ${nextTheme} theme`}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--control-border)] bg-[var(--page)] text-[var(--ink)] transition-colors hover:bg-[var(--surface)]"
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
    </button>
  )
}

export default function Navbar() {
  const headerRef = useRef(null)
  const menuButtonRef = useRef(null)
  const closeButtonRef = useRef(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [theme, setTheme] = useState(getInitialTheme)

  useEffect(() => {
    const isDark = theme === 'dark'
    const root = document.documentElement
    root.setAttribute('data-theme', theme)
    root.classList.toggle('dark', isDark)
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', isDark ? '#04202E' : '#E1F2FA')
    try {
      localStorage.setItem('portfolio-theme', theme)
    } catch {
      // Storage may be unavailable in restricted contexts.
    }
  }, [theme])

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isMenuOpen])

  const closeMenu = (restoreFocus = false) => {
    setIsMenuOpen(false)
    if (restoreFocus) menuButtonRef.current?.focus()
  }

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  const handleNavClick = (event, href) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const target = document.getElementById(href.slice(1))
    if (!target) return
    event.preventDefault()
    if (window.location.hash !== href) window.history.pushState(null, '', href)
    const headerHeight = headerRef.current?.getBoundingClientRect().height || 0
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerHeight - 8)
    window.scrollTo({
      top,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
    setIsMenuOpen(false)
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header
        ref={headerRef}
        className={`fixed inset-x-0 top-0 z-40 border-b bg-[var(--page)] transition-colors duration-200 ${
          isScrolled ? 'border-[var(--divider)]' : 'border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 md:h-[4.25rem] md:px-10">
          <a
            href="#hero"
            onClick={(event) => {
              handleNavClick(event, '#hero')
              if (window.handleLogoTap) window.handleLogoTap()
            }}
            className="whitespace-nowrap font-heading text-2xl font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--link)]"
          >
            {SITE.name}
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link.href)}
                className="font-mono text-xs tracking-wide text-[var(--secondary)] transition-colors hover:text-[var(--link-hover)] hover:underline hover:underline-offset-4"
              >
                {link.label}
              </a>
            ))}
            <div className="h-4 w-px bg-[var(--divider)]" aria-hidden="true" />
            <a
              href={SITE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--control-border)] bg-[var(--page)] text-[var(--ink)] transition-colors hover:bg-[var(--surface)]"
            >
              <svg aria-hidden="true" className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </a>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </nav>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--control-border)] bg-[var(--page)] text-[var(--ink)] transition-colors hover:bg-[var(--surface)]"
            >
              <Menu aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen && (
        <div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--page)] px-6 py-5 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--divider)] pb-4">
            <span className="font-heading text-2xl font-semibold text-[var(--ink)]">
              {SITE.name}
            </span>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => closeMenu(true)}
              aria-label="Close menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--control-border)] text-[var(--ink)] hover:bg-[var(--surface)]"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="flex flex-col gap-1 py-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => handleNavClick(event, link.href)}
                className="border-b border-[var(--divider)] py-3 font-heading text-4xl font-medium text-[var(--ink)] transition-colors hover:text-[var(--link)]"
              >
                {link.label}
              </a>
            ))}
            <a
              href={SITE.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="py-3 font-heading text-4xl font-medium text-[var(--link)] hover:text-[var(--link-hover)]"
            >
              GitHub ↗
            </a>
          </nav>

          <p className="font-mono text-xs text-[var(--secondary)]">{SITE.roleLine}</p>
        </div>
      )}
    </>
  )
}
