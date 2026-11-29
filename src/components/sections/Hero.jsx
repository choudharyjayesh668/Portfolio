import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Download, Loader2 } from 'lucide-react'
import { useMagnetic } from '@/hooks/useMagnetic'

const highlights = [
  'Backend & Full-Stack Development',
  'Java & Data Structures',
  'Open-source Contributions',
  'Personal Projects & Developer Tools',
]
const resumeFilename = 'Jayesh Choudhary Resume.pdf'

function HeroGrid() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const section = canvas?.parentElement
    const context = canvas?.getContext('2d')
    const glowCanvas = document.createElement('canvas')
    const glowContext = glowCanvas.getContext('2d')
    if (!canvas || !section || !context || !glowContext) return undefined

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, strength: 0, targetStrength: 0 }
    let width = 0
    let height = 0
    let frame = 0

    const resize = () => {
      const bounds = section.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = bounds.width
      height = bounds.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      glowCanvas.width = canvas.width
      glowCanvas.height = canvas.height
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      glowContext.setTransform(ratio, 0, 0, ratio, 0, 0)
      scheduleDraw()
    }

    const deform = (x, y) => {
      const dx = x - pointer.x
      const dy = y - pointer.y
      const distance = Math.hypot(dx, dy)
      if (distance < 1 || pointer.strength <= 0.005) return [x, y]
      const influence = Math.exp(-(distance * distance) / (2 * 190 * 190))
      const pull = 28 * influence * pointer.strength
      return [x - (dx / distance) * pull, y - (dy / distance) * pull]
    }

    const drawGrid = (targetContext) => {
      const spacing = 52
      targetContext.beginPath()
      for (let lineX = 0; lineX <= width; lineX += spacing) {
        for (let y = 0; y <= height; y += 9) {
          const [x1, y1] = deform(lineX, y)
          if (y === 0) targetContext.moveTo(x1, y1)
          else targetContext.lineTo(x1, y1)
        }
      }
      for (let lineY = 0; lineY <= height; lineY += spacing) {
        for (let x = 0; x <= width; x += 9) {
          const [x1, y1] = deform(x, lineY)
          if (x === 0) targetContext.moveTo(x1, y1)
          else targetContext.lineTo(x1, y1)
        }
      }
      targetContext.stroke()
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      const theme = getComputedStyle(document.documentElement)
      context.strokeStyle = theme.getPropertyValue('--hero-grid-line').trim() || 'rgba(138, 100, 45, 0.12)'
      context.lineWidth = 0.7
      drawGrid(context)

      if (pointer.strength > 0.01) {
        glowContext.clearRect(0, 0, width, height)
        glowContext.strokeStyle = theme.getPropertyValue('--hero-grid-glow').trim() || 'rgba(203, 163, 92, 0.24)'
        glowContext.lineWidth = 0.9
        glowContext.shadowColor = glowContext.strokeStyle
        glowContext.shadowBlur = 8 * pointer.strength
        drawGrid(glowContext)

        glowContext.shadowBlur = 0
        glowContext.globalCompositeOperation = 'destination-in'
        const fade = glowContext.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 270)
        fade.addColorStop(0, 'rgba(255, 255, 255, 0.62)')
        fade.addColorStop(0.48, 'rgba(255, 255, 255, 0.24)')
        fade.addColorStop(1, 'rgba(255, 255, 255, 0)')
        glowContext.fillStyle = fade
        glowContext.fillRect(0, 0, width, height)
        glowContext.globalCompositeOperation = 'source-over'
        context.drawImage(glowCanvas, 0, 0, width, height)
      }
    }

    function scheduleDraw() {
      if (!frame) frame = window.requestAnimationFrame(render)
    }

    function render() {
      frame = 0
      pointer.x += (pointer.targetX - pointer.x) * 0.18
      pointer.y += (pointer.targetY - pointer.y) * 0.18
      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.16
      draw()

      const moving = Math.abs(pointer.targetX - pointer.x) > 0.5 ||
        Math.abs(pointer.targetY - pointer.y) > 0.5 ||
        Math.abs(pointer.targetStrength - pointer.strength) > 0.01
      if (moving) scheduleDraw()
    }

    const onPointerMove = (event) => {
      if (reduceMotion.matches || event.pointerType === 'touch') return
      const hasSelection = window.getSelection()?.isCollapsed === false
      if (hasSelection || event.buttons > 0) {
        onPointerLeave()
        return
      }

      const bounds = section.getBoundingClientRect()
      pointer.targetX = event.clientX - bounds.left
      pointer.targetY = event.clientY - bounds.top
      pointer.targetStrength = 1
      scheduleDraw()
    }

    const onPointerLeave = () => {
      pointer.targetStrength = 0
      scheduleDraw()
    }

    const observer = new ResizeObserver(resize)
    const themeObserver = new MutationObserver(scheduleDraw)
    observer.observe(section)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    section.addEventListener('pointermove', onPointerMove, { passive: true })
    section.addEventListener('pointerleave', onPointerLeave)
    resize()

    return () => {
      observer.disconnect()
      themeObserver.disconnect()
      section.removeEventListener('pointermove', onPointerMove)
      section.removeEventListener('pointerleave', onPointerLeave)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,#000_0%,#000_68%,transparent_100%)]" />
}

export default function Hero() {
  const [downloadState, setDownloadState] = useState('idle')
  const resumePath = `${import.meta.env.BASE_URL}${encodeURIComponent(resumeFilename)}`
  const magneticProjects = useMagnetic()
  const magneticResume = useMagnetic()
  const magneticContact = useMagnetic()

  const handleDownloadResume = async (event) => {
    event.preventDefault()
    if (downloadState === 'downloading') return

    setDownloadState('downloading')
    try {
      const response = await fetch(resumePath)
      if (!response.ok) throw new Error(`Resume download failed: ${response.status}`)

      const blobUrl = window.URL.createObjectURL(await response.blob())
      const downloadLink = document.createElement('a')
      downloadLink.href = blobUrl
      downloadLink.download = resumeFilename
      document.body.appendChild(downloadLink)
      downloadLink.click()
      downloadLink.remove()
      window.URL.revokeObjectURL(blobUrl)

      setDownloadState('downloaded')
      window.setTimeout(() => setDownloadState('idle'), 2000)
    } catch {
      const downloadLink = document.createElement('a')
      downloadLink.href = resumePath
      downloadLink.download = resumeFilename
      downloadLink.click()
      setDownloadState('idle')
    }
  }

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[var(--theme-background)] px-6 pb-12 pt-28 md:px-12 md:pb-16"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[var(--theme-background)] via-[var(--theme-surface)] to-[var(--theme-background)]" />
      <HeroGrid />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-[#CBA35C]/[0.06] blur-3xl" />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl -translate-y-9 gap-12 lg:-translate-y-14 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16">
        <div>
          <p className="mb-5 font-['var(--font-dm-mono)'] text-xs uppercase tracking-[.2em] text-[var(--theme-accent)]">
            Software Developer
          </p>
          <h1 id="hero-heading" className="font-['var(--font-cormorant)'] text-[clamp(3.5rem,9vw,7.5rem)] font-medium leading-[.86] tracking-[-.04em] text-[var(--theme-text)]">
            Jayesh<br /><span className="italic text-[var(--theme-accent)]">Choudhary</span>
          </h1>
          <p className="mt-6 font-['var(--font-cormorant)'] text-2xl font-medium text-[var(--theme-text)] md:text-3xl">
            Software Developer | Java | Full-Stack Engineering
          </p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--theme-muted)] md:text-base">
            Building software, exploring systems, and contributing to open source.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a ref={magneticProjects.ref} href="#projects" className="inline-flex min-h-12 items-center gap-2 bg-[#CBA35C] px-5 py-3 font-['var(--font-dm-mono)'] text-xs font-semibold uppercase tracking-wider text-[var(--theme-text)] transition-colors hover:bg-[#d6b575] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]">
              <span ref={magneticProjects.innerRef} className="inline-flex items-center gap-2">View Projects <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></span>
            </a>
            <a ref={magneticResume.ref} href={resumePath} download={resumeFilename} onClick={handleDownloadResume} aria-label="Download resume" className="inline-flex min-h-12 items-center gap-2 border border-[var(--theme-border)] px-5 py-3 font-['var(--font-dm-mono)'] text-xs font-semibold uppercase tracking-wider text-[var(--theme-text)] transition-colors hover:border-[#CBA35C] hover:text-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]">
              <span ref={magneticResume.innerRef} className="inline-flex items-center gap-2">
                {downloadState === 'downloading' ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : downloadState === 'downloaded' ? <Check aria-hidden="true" className="h-4 w-4" /> : <ArrowDown aria-hidden="true" className="h-4 w-4" />}
                {downloadState === 'downloading' ? 'Preparing resume' : downloadState === 'downloaded' ? 'Resume downloaded' : 'Download Resume'}
              </span>
            </a>
            <a ref={magneticContact.ref} href="#contact" className="inline-flex min-h-12 items-center gap-2 border border-[var(--theme-border)] px-5 py-3 font-['var(--font-dm-mono)'] text-xs font-semibold uppercase tracking-wider text-[var(--theme-text)] transition-colors hover:border-[#CBA35C] hover:text-[var(--theme-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]">
              <span ref={magneticContact.innerRef} className="inline-flex items-center gap-2">Contact Me <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></span>
            </a>
          </div>
        </div>

        <div className="pt-7 lg:py-3">
          <p className="mb-3 font-['var(--font-dm-mono)'] text-[10px] uppercase tracking-[.2em] text-[var(--theme-accent)]">About Me</p>
          <h2 className="mb-5 font-['var(--font-cormorant)'] text-3xl font-medium text-[var(--theme-text)] md:text-4xl">A bit about what I do</h2>
          <div className="space-y-4 text-sm leading-6 text-[var(--theme-muted)]">
            <p>I’m Jayesh Choudhary, a software developer interested in backend engineering, Java, and full-stack development.</p>
            <p>I like building things, understanding how they work under the hood, and solving problems along the way. Most of my work involves building applications, working with APIs and databases, and exploring different areas of software engineering.</p>
            <p>Outside of my own projects, I contribute to open-source software and enjoy building tools that solve practical problems. I’m currently pursuing my MCA at PES University.</p>
          </div>

          <div className="mt-7 border-t border-[var(--theme-border)] pt-5">
            <h3 className="mb-4 font-['var(--font-dm-mono)'] text-[10px] uppercase tracking-[.2em] text-[var(--theme-accent)]">Quick Highlights</h3>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {highlights.map((highlight) => (
                <li key={highlight} className="flex items-center gap-3 text-sm text-[var(--theme-text)]">
                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#CBA35C]" />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </section>
  )
}
