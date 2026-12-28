import { useEffect, useRef, useState } from 'react'
import { Code2, Database, Layers, Server, Smartphone, Terminal, Wrench } from 'lucide-react'
import { EDUCATION, EXPERIENCE, SKILL_GROUPS } from '@/lib/portfolioData'

const TABS = [
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
]

const SKILL_ICONS = {
  Web: Code2,
  Backend: Server,
  Databases: Database,
  'Native apps': Smartphone,
  'Systems & modelling': Terminal,
  'Testing & delivery': Wrench,
  Learning: Layers,
}

export default function BackgroundTabs() {
  const [activeTab, setActiveTab] = useState('experience')
  const tabRefs = useRef({})

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.slice(1)
      if (hash === 'experience' || hash === 'education' || hash === 'skills') {
        setActiveTab(hash)
      }
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const selectTab = (id, focus = false) => {
    setActiveTab(id)
    if (window.location.hash !== `#${id}`) {
      window.history.replaceState(null, '', `#${id}`)
    }
    if (focus) tabRefs.current[id]?.focus()
  }

  const handleKeyDown = (event, index) => {
    let nextIndex = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = TABS.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    selectTab(TABS[nextIndex].id, true)
  }

  return (
    <section
      id="experience"
      aria-labelledby="background-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--surface-secondary)]"
    >
      <span id="education" className="scroll-mt-[68px]" aria-hidden="true" />
      <span id="skills" className="scroll-mt-[68px]" aria-hidden="true" />

      <div className="section-wrap">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="background-heading" className="section-heading">
            Background
          </h2>

          <div
            role="tablist"
            aria-label="Background sections"
            className="inline-flex rounded-[10px] border border-[var(--divider)] bg-[var(--surface-primary)] p-1"
          >
            {TABS.map((tab, index) => {
              const selected = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[tab.id] = el
                  }}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={`min-h-10 rounded-[8px] px-4 py-1.5 font-sans text-[14px] font-medium transition-colors duration-150 ${
                    selected
                      ? 'bg-[var(--action)] text-[var(--action-ink)]'
                      : 'text-[var(--secondary)] hover:bg-[var(--surface-secondary)] hover:text-[var(--ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-6 rounded-[14px] border border-[var(--divider)] bg-[var(--surface-primary)]">
          {/* Experience */}
          <div
            id="panel-experience"
            role="tabpanel"
            aria-labelledby="tab-experience"
            hidden={activeTab !== 'experience'}
            className="divide-y divide-[var(--divider)] px-5 md:px-6"
          >
            {EXPERIENCE.map((item) => (
              <article
                key={`${item.company}-${item.period}`}
                className="grid gap-1.5 py-5 md:grid-cols-[14rem_1fr] md:gap-8"
              >
                <div>
                  <p className="font-mono text-[12px] text-[var(--muted-ink)]">{item.period}</p>
                  <p className="mt-0.5 text-[15px] font-semibold text-[var(--ink)]">{item.company}</p>
                </div>
                <div>
                  <h3 className="font-heading text-[24px] font-semibold leading-tight text-[var(--ink)]">
                    {item.role}
                  </h3>
                  <p className="mt-1.5 max-w-[65ch] text-[15px] leading-[1.6] text-[var(--secondary)]">
                    {item.summary}
                  </p>
                </div>
              </article>
            ))}
          </div>

          {/* Education */}
          <div
            id="panel-education"
            role="tabpanel"
            aria-labelledby="tab-education"
            hidden={activeTab !== 'education'}
            className="grid divide-y divide-[var(--divider)] md:grid-cols-2 md:divide-x md:divide-y-0"
          >
            {EDUCATION.map((item) => (
              <article key={item.degree} className="p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[12px] text-[var(--muted-ink)]">
                    {item.period}
                  </span>
                  <span
                    className={`rounded-[6px] border px-2 py-0.5 font-mono text-[12px] font-medium ${
                      item.current
                        ? 'border-[var(--status-open-border)] bg-[var(--status-open-bg)] text-[var(--status-open-fg)]'
                        : 'border-[var(--status-draft-border)] bg-[var(--status-draft-bg)] text-[var(--status-draft-fg)]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-3 font-heading text-[24px] font-semibold leading-tight text-[var(--ink)]">
                  {item.degree}
                </h3>
                <p
                  className={`mt-1 text-[15px] ${
                    item.current ? 'font-semibold text-[var(--ink)]' : 'text-[var(--secondary)]'
                  }`}
                >
                  {item.institution}
                </p>
              </article>
            ))}
          </div>

          {/* Skills */}
          <div
            id="panel-skills"
            role="tabpanel"
            aria-labelledby="tab-skills"
            hidden={activeTab !== 'skills'}
            className="px-5 md:px-6"
          >
            <dl className="divide-y divide-[var(--divider)]">
              {SKILL_GROUPS.map(({ group, items }) => {
                const Icon = SKILL_ICONS[group] || Code2
                return (
                  <div
                    key={group}
                    className="grid gap-1.5 py-3.5 sm:grid-cols-[13.5rem_1fr] sm:items-baseline sm:gap-6"
                  >
                    <dt className="flex items-center gap-2 font-sans text-[14px] font-semibold text-[var(--ink)]">
                      <Icon aria-hidden="true" className="h-4 w-4 text-[var(--accent)]" />
                      <span>{group}</span>
                    </dt>
                    <dd className="text-[15px] leading-[1.6] text-[var(--secondary)]">{items}</dd>
                  </div>
                )
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
