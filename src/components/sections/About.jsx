import { useEffect, useRef } from 'react'
import { gsap } from '@/lib/gsap'
import { Sparkles, CheckCircle2 } from 'lucide-react'
import { TextScramble } from '@/components/shared/TextScramble'

export default function About() {
  const sectionRef = useRef(null)
  const gridRef = useRef(null)
  const glowRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate grid pattern
      if (gridRef.current) {
        gsap.to(gridRef.current, {
          x: 20,
          y: 15,
          duration: 15,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        })
      }
      // Section heading clipPath reveal
      gsap.fromTo('.about-heading',
        { clipPath: 'inset(100% 0 0 0)' },
        {
          clipPath: 'inset(0% 0 0 0)',
          duration: 1.2,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: '.about-heading',
            start: 'top 75%',
            scrub: false,
          }
        }
      )

      // Bio paragraphs stagger fade-up
      gsap.fromTo('.bio-paragraph',
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.bio-paragraph',
            start: 'top 75%',
            scrub: false,
          }
        }
      )

      // Skill items stagger fade-up
      gsap.fromTo('.skill-category-card',
        { opacity: 0, y: 25 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.skills-grid',
            start: 'top 80%',
            scrub: false,
          }
        }
      )

      // Education card reveal
      gsap.fromTo('.education-card',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.education-card',
            start: 'top 80%',
            scrub: false,
          }
        }
      )

    }, sectionRef)

    const section = sectionRef.current
    const glow = glowRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let pointerX = 0
    let pointerY = 0
    let hasPointerPosition = false
    let frame = 0

    const updateGlow = () => {
      frame = 0
      if (!hasPointerPosition || reduceMotion.matches) return

      const bounds = section.getBoundingClientRect()
      glow.style.setProperty('--glow-x', `${pointerX - bounds.left}px`)
      glow.style.setProperty('--glow-y', `${pointerY - bounds.top}px`)
      const pointerOverSection = pointerX >= bounds.left && pointerX <= bounds.right &&
        pointerY >= bounds.top && pointerY <= bounds.bottom
      glow.style.opacity = pointerOverSection ? '1' : '0'
    }
    const scheduleGlowUpdate = () => {
      if (!frame && hasPointerPosition) frame = window.requestAnimationFrame(updateGlow)
    }
    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') {
        hasPointerPosition = false
        glow.style.opacity = '0'
        return
      }
      if (reduceMotion.matches) return
      if (window.getSelection()?.isCollapsed === false || event.buttons > 0) {
        hasPointerPosition = false
        glow.style.opacity = '0'
        return
      }

      pointerX = event.clientX
      pointerY = event.clientY
      hasPointerPosition = true
      scheduleGlowUpdate()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', scheduleGlowUpdate, { passive: true, capture: true })

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', scheduleGlowUpdate, true)
      if (frame) window.cancelAnimationFrame(frame)
      ctx.revert()
    }
  }, [])

  // Skills Categories configuration reflecting actual technical areas
  const SKILL_CATEGORIES = [
    {
      title: 'Languages',
      badgeColor: 'border-amber-500/30 text-amber-400 bg-amber-500/5',
      skills: [
        { name: 'Java', icon: 'https://skillicons.dev/icons?i=java' },
        { name: 'JavaScript', icon: 'https://skillicons.dev/icons?i=javascript' },
        { name: 'HTML', icon: 'https://skillicons.dev/icons?i=html' },
        { name: 'CSS', icon: 'https://skillicons.dev/icons?i=css' },
      ],
    },
    {
      title: 'Frontend',
      badgeColor: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/5',
      skills: [
        { name: 'React.js', icon: 'https://skillicons.dev/icons?i=react' },
        { name: 'EJS', icon: 'https://skillicons.dev/icons?i=nodejs' },
        { name: 'Vite', icon: 'https://skillicons.dev/icons?i=vite' },
        { name: 'Bootstrap', icon: 'https://skillicons.dev/icons?i=bootstrap' },
        { name: 'Tailwind CSS', icon: 'https://skillicons.dev/icons?i=tailwind' },
        { name: 'React Router', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/reactrouter/reactrouter-original.svg' },
        { name: 'Axios', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/axios/axios-plain.svg' },
        { name: 'Redux', icon: 'https://skillicons.dev/icons?i=redux' },
      ],
    },
    {
      title: 'Backend',
      badgeColor: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5',
      skills: [
        { name: 'Node.js', icon: 'https://skillicons.dev/icons?i=nodejs' },
        { name: 'Express.js', icon: 'https://skillicons.dev/icons?i=express' },
        { name: 'Mongoose', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mongoose/mongoose-original.svg' },
      ],
    },
    {
      title: 'Databases',
      badgeColor: 'border-blue-500/30 text-blue-400 bg-blue-500/5',
      skills: [
        { name: 'MongoDB', icon: 'https://skillicons.dev/icons?i=mongodb' },
        { name: 'MySQL', icon: 'https://skillicons.dev/icons?i=mysql' },
      ],
    },
    {
      title: 'Tools',
      badgeColor: 'border-purple-500/30 text-purple-400 bg-purple-500/5',
      skills: [
        { name: 'Git', icon: 'https://skillicons.dev/icons?i=git' },
        { name: 'GitHub', icon: 'https://skillicons.dev/icons?i=github' },
        { name: 'VS Code', icon: 'https://skillicons.dev/icons?i=vscode' },
        { name: 'Postman', icon: 'https://skillicons.dev/icons?i=postman' },
        { name: 'Render', icon: 'https://skillicons.dev/icons?i=heroku' },
        { name: 'Vercel', icon: 'https://skillicons.dev/icons?i=vercel' },
      ],
    },
    {
      title: 'Concepts',
      badgeColor: 'border-[#CBA35C]/30 text-[var(--theme-accent)] bg-[#CBA35C]/5',
      skills: [
        { name: 'DSA', icon: 'https://skillicons.dev/icons?i=java' },
        { name: 'OOP', icon: 'https://skillicons.dev/icons?i=java' },
        { name: 'REST APIs', icon: 'https://skillicons.dev/icons?i=postman' },
        { name: 'MVC', icon: 'https://skillicons.dev/icons?i=nodejs' },
        { name: 'Authentication', icon: 'https://skillicons.dev/icons?i=auth0' },
        { name: 'JWT', icon: 'https://skillicons.dev/icons?i=security' },
        { name: 'CRUD', icon: 'https://skillicons.dev/icons?i=mongodb' },
        { name: 'API Development', icon: 'https://skillicons.dev/icons?i=postman' },
        { name: 'Database Design', icon: 'https://skillicons.dev/icons?i=mysql' },
      ],
    },
    {
      title: 'Currently Learning',
      badgeColor: 'border-indigo-500/30 text-indigo-400 bg-indigo-500/5',
      skills: [
        { name: 'TypeScript', icon: 'https://skillicons.dev/icons?i=ts' },
        { name: 'Docker', icon: 'https://skillicons.dev/icons?i=docker' },
        { name: 'CI/CD', icon: 'https://skillicons.dev/icons?i=githubactions' },
        { name: 'AI Integration', icon: 'https://skillicons.dev/icons?i=bots' },
      ],
    },
  ]

  const coursework = [
    'Data Structures & Algorithms (DSA)',
    'Object-Oriented Programming (OOP)',
    'REST APIs & API Development',
    'MVC Architecture',
    'Database Management Systems (DBMS)',
    'CRUD Operations',
    'Database Design',
    'Operating Systems',
    'Computer Networks',
  ]

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen py-28 px-6 md:px-12 bg-[var(--theme-background)] overflow-hidden"
    >
      {/* Dot grid pattern background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div
          ref={gridRef}
          className="absolute inset-0 opacity-[0.07] [mask-image:linear-gradient(to_bottom,#000_0%,#000_68%,transparent_100%)]"
          style={{
            backgroundImage: `radial-gradient(circle, #333333 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
          }}
        />
      </div>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-300"
        style={{
          background: 'radial-gradient(520px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(203, 163, 92, 0.24), transparent 72%), radial-gradient(220px circle at var(--glow-x, 50%) var(--glow-y, 50%), rgba(203, 163, 92, 0.2), transparent 75%)',
          mixBlendMode: 'screen',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20">
          <div>
            <span className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-[.2em] text-[var(--theme-accent)] mb-3 block">
              <TextScramble text="002 / Overview" />
            </span>
            <h2 className="about-heading font-['var(--font-cormorant)'] text-[clamp(36px,6vw,64px)] font-bold leading-[1.1] tracking-tight text-[var(--theme-text)]">
              About Me
            </h2>
          </div>
          <p className="mt-4 md:mt-0 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] max-w-xs leading-relaxed">
            Interested in backend engineering, Java, and full-stack development.
          </p>
        </div>

        {/* Bio Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          <div className="lg:col-span-8 space-y-6">
            <p className="bio-paragraph font-['var(--font-inter)'] text-lg md:text-xl font-light text-[var(--theme-text)] leading-relaxed">
              I’m <span className="text-[var(--theme-accent)] font-normal">Jayesh Choudhary</span>, a software developer interested in backend engineering, <span className="text-[var(--theme-text)] font-medium">Java</span>, and full-stack development.
            </p>
            <p className="bio-paragraph font-['var(--font-inter)'] text-base text-[var(--theme-muted)] leading-relaxed">
              I like building things, understanding how they work under the hood, and solving problems along the way. Most of my work involves building applications, working with APIs and databases, and exploring different areas of software engineering.
            </p>
            <p className="bio-paragraph font-['var(--font-inter)'] text-base text-[var(--theme-muted)] leading-relaxed">
              Outside of my own projects, I contribute to open-source software and enjoy building tools that solve practical problems. I’m currently pursuing my MCA at <span className="text-[var(--theme-accent)]">PES University</span>.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-center space-y-4 bg-gradient-to-br from-[var(--theme-surface)] to-[var(--theme-surface-hover)] border border-[var(--theme-border)] p-8 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#CBA35C]/5 rounded-full blur-2xl pointer-events-none" />
            <span className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-widest text-[var(--theme-accent)] block">
              Quick Highlights
            </span>
            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-1" />
                <span className="font-['var(--font-inter)'] text-sm text-[var(--theme-text)]">
                  Backend & Full-Stack Development
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-1" />
                <span className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)]">
                  Java & Data Structures
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-1" />
                <span className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)]">
                  Open-source Contributions
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)] shrink-0 mt-1" />
                <span className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)]">
                  Personal Projects & Developer Tools
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Education & Academic Background */}
        <div className="education-card mb-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-widest text-[var(--theme-accent)] mb-2 block">
                Academic Foundation
              </span>
              <h3 className="font-['var(--font-cormorant)'] text-3xl md:text-4xl font-bold text-[var(--theme-text)]">
                Education & Qualifications
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-10">
            {/* Master's Degree MCA */}
            <div className="min-h-[280px] rounded-xl border border-[var(--theme-border)]/70 bg-[var(--theme-surface)] p-8 md:min-h-[320px] md:p-10 flex flex-col justify-between">
              <div>
                <div className="mb-4 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)]">
                  In progress · 2026 – 2028
                </div>
                <h4 className="font-['var(--font-cormorant)'] text-3xl font-bold text-[var(--theme-text)] mb-2">
                  Master of Computer Applications (MCA)
                </h4>
                <p className="font-['var(--font-dm-mono)'] text-sm text-[var(--theme-accent)] uppercase tracking-wider mb-3">
                  PES University, Bangalore
                </p>
                <p className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)] leading-relaxed">
                  Advanced studies in scalable software architecture, distributed systems, and computer applications.
                </p>
              </div>
            </div>

            {/* Bachelor's Degree BCA */}
            <div className="min-h-[280px] rounded-xl border border-[var(--theme-border)]/70 bg-[var(--theme-surface)] p-8 md:min-h-[320px] md:p-10 flex flex-col justify-between">
              <div>
                <div className="mb-4 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)]">
                  Completed · 2026 <span className="mx-2 text-[var(--theme-border)]">/</span> CGPA 7.72
                </div>
                <h4 className="font-['var(--font-cormorant)'] text-3xl font-bold text-[var(--theme-text)] mb-2">
                  Bachelor of Computer Applications (BCA)
                </h4>
                <p className="font-['var(--font-dm-mono)'] text-sm text-[var(--theme-muted)] uppercase tracking-wider mb-3">
                  OM SAI DEGREE COLLEGE • Bangalore University
                </p>
                <p className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)] leading-relaxed">
                  Strong foundational curriculum in software development, data structures, and database management.
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--theme-border)]/60 pt-6">
            <div className="flex items-center gap-2 mb-4 text-[var(--theme-text)] font-['var(--font-dm-mono)'] text-xs uppercase tracking-wider">
              <span>Concepts & Relevant Coursework</span>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-2">
              {coursework.map((course, index) => (
                <span
                  key={course}
                  className="text-xs font-['var(--font-dm-mono)'] text-[var(--theme-muted)]"
                >
                  {course}{index < coursework.length - 1 && <span className="ml-3 text-[var(--theme-border)]">·</span>}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Skills & Technologies Section */}
        <div className="mb-24">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="font-['var(--font-dm-mono)'] text-xs uppercase tracking-widest text-[var(--theme-accent)] mb-2 block">
              [ Tech Stack ]
            </span>
            <h3 className="font-['var(--font-cormorant)'] text-3xl md:text-5xl font-bold text-[var(--theme-text)] mb-3">
              Skills & Technologies
            </h3>
            <p className="font-['var(--font-inter)'] text-sm text-[var(--theme-muted)]">
              Comprehensive technical toolkit across frontend, backend, database architectures, and development workflows.
            </p>
          </div>

          <div className="skills-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SKILL_CATEGORIES.map((category, index) => {
              const isCurrentlyLearning = index === SKILL_CATEGORIES.length - 1;
              return (
                <div
                  key={category.title}
                  className={`skill-category-card bg-gradient-to-br from-[var(--theme-surface)] to-[var(--theme-surface-hover)] border border-[var(--theme-border)] rounded-xl p-5 sm:p-6 hover:border-[#CBA35C]/50 transition-all duration-300 group h-full flex flex-col justify-between ${
                    isCurrentlyLearning
                      ? 'md:col-span-2 md:w-[calc(50%-0.625rem)] md:mx-auto lg:w-full lg:col-span-1 lg:col-start-2 lg:mx-0'
                      : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--theme-border)]">
                      <h4 className="font-['var(--font-cormorant)'] text-xl font-bold text-[var(--theme-text)] group-hover:text-[var(--theme-accent)] transition-colors">
                        {category.title}
                      </h4>
                      <span className={`text-[10px] uppercase font-['var(--font-dm-mono)'] px-2.5 py-0.5 rounded-full border ${category.badgeColor}`}>
                        {category.skills.length} skills
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {category.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className="flex flex-col items-center justify-center py-2.5 px-2.5 rounded-lg bg-[var(--theme-background)]/70 border border-[var(--theme-border)] hover:border-[#CBA35C]/60 hover:bg-[var(--theme-surface-hover)] transition-all duration-200"
                        >
                          <img
                            src={skill.icon}
                            alt={skill.name}
                            className="w-6 h-6 mb-2 group-hover:scale-110 transition-transform"
                          />
                          <span className="font-['var(--font-dm-mono)'] text-[11px] text-[var(--theme-muted)] text-center leading-tight break-words">
                            {skill.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
            );
          })}
        </div>
        </div>

      </div>
    </section>
  )
}
