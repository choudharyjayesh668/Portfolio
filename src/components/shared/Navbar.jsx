import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { Menu, X, Code, Moon, Sun } from 'lucide-react'
import { TextScramble } from '@/components/shared/TextScramble'

function ThemeToggle({ isDark, onToggle }) {
  const Icon = isDark ? Sun : Moon
  const nextTheme = isDark ? 'light' : 'dark'

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Switch to ${nextTheme} theme`}
      aria-pressed={isDark}
      title={`Switch to ${nextTheme} theme`}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--theme-border)] text-[var(--theme-accent)] transition-colors hover:bg-[var(--theme-surface)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
    >
      <Icon aria-hidden="true" className="h-4 w-4" />
    </button>
  )
}

export default function Navbar() {
  const navRef = useRef(null)
  const mobileMenuRef = useRef(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.setAttribute('content', isDark ? '#090909' : '#fbfaf7')
  }, [isDark])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Page load animation - fade in and slide down
      gsap.fromTo(navRef.current,
        { opacity: 0, y: -50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.2,
        }
      )

      // Add backdrop-blur and border on scroll
      gsap.fromTo(navRef.current,
        { backdropFilter: 'blur(0px)', borderColor: 'transparent' },
        {
          backdropFilter: 'blur(12px)',
          borderColor: 'rgba(255, 255, 255, 0.1)',
          duration: 0.3,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: navRef.current,
            start: 'top 10',
            end: 'top 50',
            toggleActions: 'play reverse play reverse',
            scrub: true,
          }
        }
      )
    }, navRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (isMenuOpen && mobileMenuRef.current) {
      const ctx = gsap.context(() => {
        // Animate menu overlay in
        gsap.fromTo('.mobile-menu-overlay',
          { opacity: 0 },
          { opacity: 1, duration: 0.3, ease: 'power2.out' }
        )

        // Animate nav links with text fill effect
        gsap.fromTo('.mobile-nav-link',
          { opacity: 0, y: 50, backgroundPosition: '200% center' },
          {
            opacity: 1,
            y: 0,
            backgroundPosition: '0% center',
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
          }
        )
      }, mobileMenuRef)
      return () => ctx.revert()
    }
  }, [isMenuOpen])

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const handleSmoothScroll = (e, targetId) => {
    e.preventDefault()
    const target = document.querySelector(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.location.href = '/' + targetId
    }
    setIsMenuOpen(false)
  }

  return (
    <>
      <nav
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-40 transition-all duration-300"
      >
        <div className="max-w-6xl mx-auto px-6 md:px-12 py-6 flex justify-between items-center relative">
          {/* Blur drop effect */}
          <div className="absolute inset-0 bg-[var(--theme-background)]/80 backdrop-blur-xl blur-md rounded-xl -z-10" />
          
          <a
            href="#hero"
            onClick={(e) => {
              handleSmoothScroll(e, '#hero')
              if (window.handleLogoTap) {
                window.handleLogoTap()
              }
            }}
            aria-label="Navigate to hero section"
            className="flex items-center gap-2 text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors relative z-10"
          >
            <Code className="w-7 h-7 text-[var(--theme-accent)]" />
            <span className="font-['var(--font-cormorant)'] text-2xl font-bold tracking-wide">Jayesh Choudhary</span>
          </a>
          
          {/* Desktop nav links */}
          <div className="hidden xl:flex gap-5 items-center relative z-10">
            <a
              href="#about"
              onClick={(e) => handleSmoothScroll(e, '#about')}
              aria-label="Navigate to about section"
              className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"
            >
              <TextScramble text="About" />
            </a>
            <a
              href="#coding-activity"
              onClick={(e) => handleSmoothScroll(e, '#coding-activity')}
              aria-label="Navigate to coding activity and hackathons"
              className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"
            >
              <TextScramble text="Hackathons & Contributions" />
            </a>
            <a href="#projects" onClick={(e) => handleSmoothScroll(e, '#projects')} aria-label="Navigate to projects section" className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"><TextScramble text="Projects" /></a>
            <a
              href="#education"
              onClick={(e) => handleSmoothScroll(e, '#education')}
              aria-label="Navigate to education section"
              className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"
            >
              <TextScramble text="College" />
            </a>
            <a href="#experience" onClick={(e) => handleSmoothScroll(e, '#experience')} className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"><TextScramble text="Experience" /></a>
            <a href="#contact" onClick={(e) => handleSmoothScroll(e, '#contact')} aria-label="Navigate to contact section" className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"><TextScramble text="Contact" /></a>
            <a
              href="https://github.com/choudharyjayesh668"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"
              aria-label="GitHub"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
            <ThemeToggle isDark={isDark} onToggle={() => setIsDark((dark) => !dark)} />
          </div>

          {/* Mobile hamburger button */}
          <button
            onClick={toggleMenu}
            className="xl:hidden relative z-10 text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Full-screen mobile menu overlay */}
      {isMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="mobile-menu-overlay fixed inset-0 z-50 bg-[var(--theme-background)] flex items-center justify-center"
        >
          <button
            onClick={toggleMenu}
            className="absolute top-8 right-12 text-[var(--theme-muted)] hover:text-[var(--theme-text)] transition-colors"
            aria-label="Close menu"
          >
            <X className="w-8 h-8" />
          </button>
          
          <div className="flex flex-col gap-10 text-center">
            <a
              href="#about"
              onClick={(e) => handleSmoothScroll(e, '#about')}
              aria-label="Navigate to about section"
              className="mobile-nav-link font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundImage: 'linear-gradient(90deg, var(--theme-text) 50%, transparent 50%)',
                backgroundSize: '200% 100%',
              }}
            >
              About
            </a>

            <a
              href="#coding-activity"
              onClick={(e) => handleSmoothScroll(e, '#coding-activity')}
              aria-label="Navigate to coding activity and hackathons"
              className="mobile-nav-link font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundImage: 'linear-gradient(90deg, var(--theme-text) 50%, transparent 50%)',
                backgroundSize: '200% 100%',
              }}
            >
              Hackathons & Contributions
            </a>
            <a
              href="#projects"
              onClick={(e) => handleSmoothScroll(e, '#projects')}
              aria-label="Navigate to projects section"
              className="mobile-nav-link font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundImage: 'linear-gradient(90deg, var(--theme-text) 50%, transparent 50%)',
                backgroundSize: '200% 100%',
              }}
            >
              Projects
            </a>
            <a
              href="#education"
              onClick={(e) => handleSmoothScroll(e, '#education')}
              aria-label="Navigate to education section"
              className="mobile-nav-link font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundImage: 'linear-gradient(90deg, var(--theme-text) 50%, transparent 50%)',
                backgroundSize: '200% 100%',
              }}
            >
              College
            </a>
            <a href="#experience" onClick={(e) => handleSmoothScroll(e, '#experience')} aria-label="Navigate to experience section" className="mobile-nav-link font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors">Experience</a>
            <a href="#contact" onClick={(e) => handleSmoothScroll(e, '#contact')} aria-label="Navigate to contact section" className="mobile-nav-link font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors">Contact</a>
            <a
              href="https://github.com/choudharyjayesh668"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit GitHub profile"
              className="mobile-nav-link flex items-center justify-center gap-4 font-['var(--font-cormorant)'] text-5xl md:text-7xl text-[var(--theme-text)] hover:text-[var(--theme-accent)] transition-colors"
              style={{
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundImage: 'linear-gradient(90deg, var(--theme-text) 50%, transparent 50%)',
                backgroundSize: '200% 100%',
              }}
            >
              GitHub
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </a>
            <ThemeToggle isDark={isDark} onToggle={() => setIsDark((dark) => !dark)} />
          </div>
        </div>
      )}
    </>
  )
}
