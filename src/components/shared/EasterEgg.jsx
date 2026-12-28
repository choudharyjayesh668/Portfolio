import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'

export default function EasterEgg() {
  const [showToast, setShowToast] = useState(false)
  const toastRef = useRef(null)
  const sequenceRef = useRef([])
  const logoTapRef = useRef(0)
  const logoTapTimeoutRef = useRef(null)

  const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

  useEffect(() => {
    const handleKeyDown = (e) => {
      sequenceRef.current.push(e.key)
      if (sequenceRef.current.length > KONAMI_CODE.length) {
        sequenceRef.current.shift()
      }

      if (sequenceRef.current.join('') === KONAMI_CODE.join('')) {
        triggerEasterEgg()
        sequenceRef.current = []
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const triggerEasterEgg = () => {
    const headings = document.querySelectorAll('h1, h2')
    const accentColors = ['#4FB3DA', '#98D5EE', '#1786B4', '#0F5E83']

    let repeatCount = 0
    gsap.to(headings, {
      color: accentColors[0],
      duration: 0.3,
      repeat: 3,
      yoyo: true,
      onRepeat: function () {
        gsap.set(this.targets(), { color: accentColors[repeatCount % accentColors.length] })
        repeatCount++
      },
      onComplete: () => {
        gsap.set(headings, { clearProps: 'color' })
      },
    })

    setShowToast(true)
    if (toastRef.current) {
      gsap.fromTo(
        toastRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
      )

      gsap.to(toastRef.current, {
        opacity: 0,
        delay: 1.5,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => setShowToast(false),
      })
    }
  }

  const handleLogoTap = () => {
    logoTapRef.current++
    if (logoTapTimeoutRef.current) clearTimeout(logoTapTimeoutRef.current)
    logoTapTimeoutRef.current = setTimeout(() => {
      logoTapRef.current = 0
    }, 2000)

    if (logoTapRef.current === 5) {
      triggerEasterEgg()
      logoTapRef.current = 0
    }
  }

  useEffect(() => {
    window.handleLogoTap = () => handleLogoTap()
    return () => {
      delete window.handleLogoTap
    }
  }, [])

  return showToast ? (
    <div
      ref={toastRef}
      className="fixed bottom-8 left-1/2 z-[9999] -translate-x-1/2 rounded-lg border border-[var(--control-border)] bg-[var(--surface)] px-6 py-3 pointer-events-none"
    >
      <span className="font-mono text-sm text-[var(--ink)]">you found it :)</span>
    </div>
  ) : null
}
