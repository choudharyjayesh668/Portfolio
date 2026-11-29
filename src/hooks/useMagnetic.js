import { useRef, useEffect } from 'react'
import { gsap } from '@/lib/gsap'

export function useMagnetic() {
  const ref = useRef(null)
  const innerRef = useRef(null)

  useEffect(() => {
    const element = ref.current
    const innerElement = innerRef.current

    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const handleMouseMove = (e) => {
      const rect = element.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      
      const deltaX = e.clientX - centerX
      const deltaY = e.clientY - centerY
      
      // Keep the magnetic response subtle so controls stay easy to target.
      gsap.to(element, {
        x: deltaX * 0.12,
        y: deltaY * 0.12,
        duration: 0.25,
        ease: 'power2.out',
      })

      // Let the label move slightly inside the button surface.
      if (innerElement) {
        gsap.to(innerElement, {
          x: deltaX * 0.05,
          y: deltaY * 0.05,
          duration: 0.25,
          ease: 'power2.out',
        })
      }
    }

    const handleMouseLeave = () => {
      // Return without an elastic overshoot.
      gsap.to(element, {
        x: 0,
        y: 0,
        duration: 0.35,
        ease: 'power2.out',
      })

      // Reset inner text position
      if (innerElement) {
        gsap.to(innerElement, {
          x: 0,
          y: 0,
          duration: 0.35,
          ease: 'power2.out',
        })
      }
    }

    element.addEventListener('mousemove', handleMouseMove)
    element.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      element.removeEventListener('mousemove', handleMouseMove)
      element.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [])

  return { ref, innerRef }
}
