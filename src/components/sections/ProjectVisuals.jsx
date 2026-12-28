import { useMemo, useState } from 'react'
import { ArrowRight, Database, FileText, Folder, HardDrive, Mic, RotateCcw, Search, Send, ShieldCheck } from 'lucide-react'

/* -------------------------------------------------------------------------- */
/* QuickQuit — labelled macOS quit simulation (never captures real shortcuts) */
/* -------------------------------------------------------------------------- */
const INITIAL_APPS = [
  { id: 'chess', name: 'Chess', note: 'Open Dock app', rule: 'quit' },
  { id: 'textedit', name: 'TextEdit', note: 'Unsaved: notes.txt', rule: 'prompt' },
  { id: 'calculator', name: 'Calculator', note: 'In Keep Open list', rule: 'keep' },
  { id: 'finder', name: 'Finder', note: 'Always open', rule: 'system' },
]

export function QuickQuitVisual() {
  const [triggered, setTriggered] = useState(false)
  const [textEditChoice, setTextEditChoice] = useState(null)

  const handleReset = () => {
    setTriggered(false)
    setTextEditChoice(null)
  }

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--theme-border)] pb-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
            Interactive simulation
          </p>
          <p className="mt-0.5 text-xs text-[var(--secondary)]">
            Simulated — does not capture your keyboard.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTriggered(true)
              setTextEditChoice(null)
            }}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--theme-accent-fill)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--theme-accent-ink)] transition-colors hover:bg-[var(--theme-accent-fill-hover)]"
          >
            Try shortcut
            <kbd className="rounded bg-[var(--page)] px-1 py-0.5 text-[10px] text-[var(--ink)]">⌃⇧Q</kbd>
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset QuickQuit simulation"
            className="inline-flex min-h-9 items-center gap-1 rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--theme-muted)] transition-colors hover:border-[var(--theme-accent)] hover:text-[var(--theme-text)]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-[var(--theme-border)]">
        {INITIAL_APPS.map((app) => {
          let statusText = 'Running'
          let statusTone = 'text-[var(--theme-muted)]'

          if (triggered) {
            if (app.rule === 'quit') {
              statusText = 'Quit cleanly'
              statusTone = 'text-[var(--link)]'
            } else if (app.rule === 'keep') {
              statusText = 'Kept open'
              statusTone = 'text-[var(--secondary)]'
            } else if (app.rule === 'system') {
              statusText = 'Stays open'
              statusTone = 'text-[var(--secondary)]'
            } else if (app.rule === 'prompt') {
              statusText =
                textEditChoice === 'saved'
                  ? 'Saved & quit'
                  : textEditChoice === 'discarded'
                    ? 'Closed without saving'
                    : textEditChoice === 'cancelled'
                      ? 'Kept open (cancelled)'
                      : 'Waiting to save…'
              statusTone =
                textEditChoice === 'saved' || textEditChoice === 'discarded'
                  ? 'text-[var(--link)]'
                  : 'text-[var(--ink)]'
            }
          }

          return (
            <li key={app.id} className="py-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--theme-text)]">{app.name}</p>
                  <p className="font-mono text-[11px] text-[var(--theme-muted)]">{app.note}</p>
                </div>
                <span className={`shrink-0 font-mono text-[11px] font-medium ${statusTone}`}>
                  {statusText}
                </span>
              </div>

              {triggered && app.rule === 'prompt' && !textEditChoice && (
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--theme-accent)]/40 bg-[var(--theme-card)] px-3 py-2">
                  <span className="text-xs text-[var(--theme-text)]">
                    Save changes to <code className="font-mono">notes.txt</code>?
                  </span>
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => setTextEditChoice('discarded')}
                      className="rounded border border-[var(--theme-border)] px-2 py-1 text-[var(--theme-muted)] hover:text-[var(--theme-text)]"
                    >
                      Don’t save
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextEditChoice('cancelled')}
                      className="rounded border border-[var(--theme-border)] px-2 py-1 text-[var(--theme-muted)] hover:text-[var(--theme-text)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => setTextEditChoice('saved')}
                      className="rounded bg-[var(--theme-accent-fill)] px-2.5 py-1 font-medium text-[var(--theme-accent-ink)]"
                    >
                      Save
                    </button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* VoltDex — offline FTS4 exact-rating search preview (demo prices)           */
/* -------------------------------------------------------------------------- */
const VOLTDEX_DEMO_ITEMS = [
  { code: 'SW-6A-W', name: 'Modular 1-Way Switch', rating: '6A', price: '₹85', tokens: ['6a', '6 amp', 'switch', 'modular', 'sw-6a-w'] },
  { code: 'SK-6A-W', name: '3-Pin Socket Shutter', rating: '6A', price: '₹145', tokens: ['6a', '6 amp', 'socket', 'sk-6a-w'] },
  { code: 'SW-16A-W', name: 'Power Switch w/ Indicator', rating: '16A', price: '₹195', tokens: ['16a', '16 amp', 'switch', 'power', 'sw-16a-w'] },
  { code: 'SK-16A-W', name: 'Heavy-Duty Power Socket', rating: '16A', price: '₹260', tokens: ['16a', '16 amp', 'socket', 'power', 'sk-16a-w'] },
]

function normalizeQuery(value) {
  return value.trim().toLowerCase().replace(/\b(\d+)\s*(?:amps?|amperes?|a)\b/g, '$1a')
}

export function VoltDexVisual() {
  const [query, setQuery] = useState('6 amp')

  const matches = useMemo(() => {
    const normalized = normalizeQuery(query)
    if (!normalized) return VOLTDEX_DEMO_ITEMS
    const terms = normalized.split(/\s+/).filter(Boolean)
    return VOLTDEX_DEMO_ITEMS.filter((item) =>
      terms.every((term) => {
        if (/^\d+a$/.test(term)) return item.rating.toLowerCase() === term
        return (
          item.name.toLowerCase().includes(term) ||
          item.code.toLowerCase().includes(term) ||
          item.rating.toLowerCase() === term
        )
      }),
    )
  }, [query])

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
          Offline search preview · demo prices
        </p>
        <div className="flex gap-1">
          {['6 amp', '6A', '16A'].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setQuery(preset)}
              className={`rounded border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                query.toLowerCase() === preset.toLowerCase()
                  ? 'border-[var(--theme-accent)] bg-[var(--theme-card)] text-[var(--theme-accent)]'
                  : 'border-[var(--theme-border)] text-[var(--theme-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-2.5 flex items-center gap-2 rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] px-3 py-2">
        <Search aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[var(--theme-muted)]" />
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Try VoltDex demo search"
          placeholder="Search rating or code (e.g. 6 amp)"
          className="w-full bg-transparent font-mono text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-muted)] focus:outline-none"
        />
      </label>

      <ul className="mt-3 space-y-1.5">
        {matches.length === 0 ? (
          <li className="rounded border border-dashed border-[var(--theme-border)] px-3 py-2 text-center font-mono text-[11px] text-[var(--theme-muted)]">
            No matching demo items.
          </li>
        ) : (
          matches.map((item) => (
            <li
              key={item.code}
              className="flex items-center justify-between gap-2 rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] px-3 py-2"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[var(--theme-text)]">{item.name}</p>
                <p className="font-mono text-[10px] text-[var(--theme-muted)]">{item.code}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                <span className="rounded bg-[var(--theme-surface)] px-1.5 py-0.5 text-[var(--theme-accent)]">
                  {item.rating}
                </span>
                <span className="tabular-nums text-[var(--theme-text)]">{item.price}</span>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* J-Drive — folder view + Telegram / MongoDB cursor pagination diagram       */
/* -------------------------------------------------------------------------- */
export function JDriveVisual() {
  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
        Storage architecture · labelled example
      </p>

      <div className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-center font-mono text-[10px]">
        <div className="rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] p-2">
          <Folder aria-hidden="true" className="mx-auto h-4 w-4 text-[var(--theme-accent)]" />
          <p className="mt-1 font-medium text-[var(--theme-text)]">React UI</p>
          <p className="text-[var(--theme-muted)]">10 / page</p>
        </div>
        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[var(--theme-muted)]" />
        <div className="rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] p-2">
          <Database aria-hidden="true" className="mx-auto h-4 w-4 text-[var(--theme-accent)]" />
          <p className="mt-1 font-medium text-[var(--theme-text)]">MongoDB</p>
          <p className="text-[var(--theme-muted)]">metadata</p>
        </div>
        <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 text-[var(--theme-muted)]" />
        <div className="rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] p-2">
          <Send aria-hidden="true" className="mx-auto h-4 w-4 text-[var(--theme-accent)]" />
          <p className="mt-1 font-medium text-[var(--theme-text)]">Telegram</p>
          <p className="text-[var(--theme-muted)]">file bytes</p>
        </div>
      </div>

      <div className="mt-3 space-y-1.5 rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] p-2.5 font-mono text-[11px]">
        <div className="flex items-center justify-between text-[var(--theme-muted)]">
          <span>/College/DBMS-Notes.pdf</span>
          <span>cursor → next 10</span>
        </div>
        <div className="flex items-center justify-between text-[var(--theme-text)]">
          <span className="flex items-center gap-1.5">
            <FileText aria-hidden="true" className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
            project-report.docx
          </span>
          <span className="text-[var(--theme-muted)]">indexed</span>
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* SpeakFree — text-only Hinglish dictation sample (no microphone requested)  */
/* -------------------------------------------------------------------------- */
const SAMPLE_TEXT = 'Kal demo hai, let’s test the build.'

export function SpeakFreeVisual() {
  const [step, setStep] = useState(2)
  const shown =
    step === 0
      ? 'Listening (sample)…'
      : step === 1
        ? 'Kal demo hai…'
        : SAMPLE_TEXT

  const replay = () => {
    setStep(0)
    window.setTimeout(() => setStep(1), 500)
    window.setTimeout(() => setStep(2), 1100)
  }

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
          Text-only sample · no mic access
        </p>
        <button
          type="button"
          onClick={replay}
          className="inline-flex items-center gap-1 rounded border border-[var(--theme-border)] bg-[var(--theme-card)] px-2 py-0.5 font-mono text-[10px] text-[var(--theme-muted)] hover:border-[var(--theme-accent)] hover:text-[var(--theme-text)]"
        >
          <RotateCcw aria-hidden="true" className="h-3 w-3" />
          Replay
        </button>
      </div>

      <div className="mt-3 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-card)] p-3.5">
        <div className="flex items-center gap-2 font-mono text-[10px] text-[var(--theme-muted)]">
          <Mic aria-hidden="true" className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
          <span>Hold Fn → speak → release to insert</span>
        </div>
        <p className="mt-2.5 min-h-[1.75rem] font-sans text-sm font-medium text-[var(--theme-text)]">
          {shown}
        </p>
      <div className="mt-2.5 flex items-center gap-1.5 border-t border-[var(--divider)] pt-2 font-mono text-[10px] text-[var(--secondary)]">
          <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5 text-[var(--link)]" />
          Previous clipboard preserved on paste fallback
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Monsoon Twin — schematic 32×36 perturbation comparison                     */
/* -------------------------------------------------------------------------- */
const GRID_CELLS = Array.from({ length: 48 }, (_, index) => {
  const row = Math.floor(index / 8)
  const col = index % 8
  const bayInfluence = Math.exp(-(((row - 3.6) ** 2 + (col - 5.4) ** 2) / 5.2))
  const baseline = 0.22 + 0.55 * Math.exp(-(((row - 2.8) ** 2 + (col - 3.2) ** 2) / 8))
  return { index, baseline, delta: Math.min(1, baseline + bayInfluence * 0.52) }
})

export function MonsoonTwinVisual() {
  const [scenario, setScenario] = useState('warm')

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
          Schematic 32 × 36 grid comparison
        </p>
        <div className="flex rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] p-0.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={() => setScenario('baseline')}
            className={`rounded px-2 py-0.5 transition-colors ${
              scenario === 'baseline'
                ? 'bg-[var(--action)] text-[var(--action-ink)] font-medium'
                : 'text-[var(--secondary)]'
            }`}
          >
            Baseline
          </button>
          <button
            type="button"
            onClick={() => setScenario('warm')}
            className={`rounded px-2 py-0.5 transition-colors ${
              scenario === 'warm'
                ? 'bg-[var(--theme-accent-fill)] text-[var(--theme-accent-ink)] font-medium'
                : 'text-[var(--theme-muted)]'
            }`}
          >
            +3°C BoB
          </button>
        </div>
      </div>

      <div
        role="img"
        aria-label={
          scenario === 'warm'
            ? 'Schematic illustration showing warmer anomaly over the Bay of Bengal region'
            : 'Schematic illustration showing baseline starting grid'
        }
        className="mt-3 grid grid-cols-8 gap-1 rounded-lg border border-[var(--divider)] bg-[#04202E] p-2.5"
      >
        {GRID_CELLS.map((cell) => (
          <span
            key={cell.index}
            className="aspect-[4/3] rounded-[2px] transition-colors duration-300"
            style={{
              backgroundColor:
                scenario === 'warm'
                  ? cell.delta > 0.72
                    ? '#4FB3DA'
                    : cell.delta > 0.5
                      ? '#1786B4'
                      : '#0F5E83'
                  : cell.baseline > 0.58
                    ? '#98D5EE'
                    : cell.baseline > 0.36
                      ? '#1786B4'
                      : '#0A3C55',
            }}
          />
        ))}
      </div>
      <p className="mt-2 font-mono text-[10px] text-[var(--secondary)]">
        Illustrative diagram.
      </p>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* JiluDB — Java HashMap + custom serializer disk round-trip                  */
/* -------------------------------------------------------------------------- */
export function JiluDBVisual() {
  const steps = [
    { icon: FileText, title: 'Collection API', sub: 'insert / find / update' },
    { icon: Database, title: 'HashMap Store', sub: 'in-memory records' },
    { icon: HardDrive, title: 'Disk Serializer', sub: 'custom parser on boot' },
  ]

  return (
    <div className="rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--theme-accent)]">
        Persistence round-trip
      </p>
      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {steps.map(({ icon: Icon, title, sub }) => (
          <div
            key={title}
            className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-card)] p-3"
          >
            <Icon aria-hidden="true" className="h-4 w-4 text-[var(--theme-accent)]" />
            <p className="mt-2 text-xs font-medium text-[var(--theme-text)]">{title}</p>
            <p className="mt-0.5 font-mono text-[10px] text-[var(--theme-muted)]">{sub}</p>
          </div>
        ))}
      </div>
      <div className="mt-2.5 rounded-md border border-[var(--theme-border)] bg-[var(--theme-card)] px-3 py-2 font-mono text-[11px] text-[var(--theme-muted)]">
        write → serialize → flush to disk → restart → parse → restore HashMap
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* ZEROHOUR — TLS handshake fingerprint monitoring schematic                  */
/* -------------------------------------------------------------------------- */
export function ZeroHourVisual() {
  const flows = [
    { host: 'tls-session #01', state: 'Stable', note: 'Baseline fingerprint' },
    { host: 'tls-session #02', state: 'Stable', note: 'Matches TRW threshold' },
    { host: 'tls-session #03', state: 'Alert', note: 'Fingerprint drift detected' },
  ]
  return (
    <div className="rounded-xl border border-[var(--divider)] bg-[var(--surface-secondary)] p-4">
      <p className="font-mono text-[12px] text-[var(--muted-ink)]">
        Illustrative TLS handshake monitor · no traffic decryption
      </p>
      <ul className="mt-3 space-y-2">
        {flows.map((flow) => (
          <li
            key={flow.host}
            className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--divider)] bg-[var(--surface-primary)] px-3 py-2 font-mono text-[12px]"
          >
            <div>
              <p className="font-medium text-[var(--ink)]">{flow.host}</p>
              <p className="text-[11px] text-[var(--muted-ink)]">{flow.note}</p>
            </div>
            <span
              className={`rounded-[6px] border px-2 py-0.5 text-[11px] font-medium ${
                flow.state === 'Alert'
                  ? 'border-[var(--status-closed-border)] bg-[var(--status-closed-bg)] text-[var(--status-closed-fg)]'
                  : 'border-[var(--status-open-border)] bg-[var(--status-open-bg)] text-[var(--status-open-fg)]'
              }`}
            >
              {flow.state}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ProjectVisual({ kind }) {
  switch (kind) {
    case 'quickquit':
      return <QuickQuitVisual />
    case 'voltdex':
      return <VoltDexVisual />
    case 'j-drive':
      return <JDriveVisual />
    case 'speakfree':
      return <SpeakFreeVisual />
    case 'monsoon-twin':
      return <MonsoonTwinVisual />
    case 'zerohour':
      return <ZeroHourVisual />
    case 'jiludb':
      return <JiluDBVisual />
    default:
      return null
  }
}
