export function RepoIcon({ repo = '', className = 'h-4 w-4' }) {
  const key = repo.toLowerCase()

  if (key.includes('adobe') || key.includes('react spectrum')) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={`${className} shrink-0`}
        fill="#EB1000"
      >
        <path d="M13.966 22.624l-1.69-4.281H8.122l3.892-9.144 5.662 13.425h-3.71zM8.884 1.376H0v21.248zm15.116 0h-8.884L24 22.624z" />
      </svg>
    )
  }

  if (key.includes('lightning')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="#EAB308">
        <path d="M13.5 2L4 14h6l-1.5 8L20 10h-6l-.5-8z" />
      </svg>
    )
  }

  if (key.includes('storybook')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="#FF4785">
        <rect x="3" y="2" width="18" height="20" rx="2.5" />
        <path
          d="M15.4 6.7c-.2-.9-1.1-1.5-2.6-1.5-1.7 0-2.9.9-2.9 2.2 0 1.4 1.1 2 2.7 2.4 1.1.3 1.4.6 1.4 1.1 0 .6-.5 1-1.3 1-.9 0-1.4-.4-1.5-1.2l-2 .2c.2 1.8 1.5 2.8 3.6 2.8 2 0 3.3-1 3.3-2.5 0-1.4-1-2.1-2.6-2.5-1.2-.3-1.5-.6-1.5-1.1 0-.5.4-.8 1.1-.8.7 0 1.1.3 1.2 1l1.1-.1z"
          fill="#FFFFFF"
        />
      </svg>
    )
  }

  if (key.includes('checkstyle')) {
    return (
      <span
        aria-hidden="true"
        className={`${className} inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#2D6A4F] font-mono text-[9px] font-medium text-white`}
      >
        CS
      </span>
    )
  }

  if (key.includes('nxt')) {
    return (
      <span
        aria-hidden="true"
        className={`${className} inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#0F5E83] font-mono text-[9px] font-medium text-white`}
      >
        NX
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} inline-flex shrink-0 items-center justify-center rounded-[4px] border border-[var(--divider)] bg-[var(--surface-secondary)] font-mono text-[9px] font-medium text-[var(--secondary)]`}
    >
      GH
    </span>
  )
}

export function EventMark({ id }) {
  const meta = {
    'machzero-2026': { label: 'MZ', bg: '#0A3C55', fg: '#E1F2FA' },
    'zerohour-hackathon': { label: 'ZH', bg: '#1E293B', fg: '#F0F7FA' },
    'yugaantar-devforge': { label: 'YD', bg: '#0F5E83', fg: '#E1F2FA' },
    'pixels-community': { label: 'PX', bg: '#102B3B', fg: '#98D5EE' },
  }[id] || { label: 'EV', bg: '#0A3C55', fg: '#E1F2FA' }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border border-[var(--divider)] font-mono text-[11px] font-medium tracking-tight"
      style={{ backgroundColor: meta.bg, color: meta.fg }}
    >
      {meta.label}
    </span>
  )
}
