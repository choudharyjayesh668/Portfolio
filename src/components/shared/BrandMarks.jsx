export function RepoIcon({ repo = '', className = 'h-4 w-4' }) {
  const key = repo.toLowerCase()

  if (key.includes('quickquit')) {
    return (
      <img
        src="/quickquit-icon.png"
        alt=""
        aria-hidden="true"
        className={`${className} shrink-0 rounded-[22%] object-contain`}
      />
    )
  }

  if (key.includes('adobe') || key.includes('react spectrum')) {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="#EB1000">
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

  const monogram = key.includes('nxt')
    ? { label: 'NX', bg: '#0F5E83', fg: '#E1F2FA' }
    : key.includes('monsoon')
      ? { label: 'MT', bg: '#1786B4', fg: '#FFFFFF' }
      : key.includes('zerohour')
        ? { label: 'ZH', bg: '#1E293B', fg: '#F0F7FA' }
        : key.includes('j-drive')
          ? { label: 'JD', bg: '#0F5E83', fg: '#FFFFFF' }
          : key.includes('voltdex')
            ? { label: 'VD', bg: '#04202E', fg: '#98D5EE' }
            : key.includes('speakfree')
              ? { label: 'SF', bg: '#102B3B', fg: '#E1F2FA' }
              : key.includes('jiludb')
                ? { label: 'DB', bg: '#0A3C55', fg: '#98D5EE' }
                : key.includes('portfolio')
                  ? { label: 'PF', bg: '#0F5E83', fg: '#FFFFFF' }
                  : null

  if (monogram) {
    return (
      <span
        aria-hidden="true"
        className={`${className} inline-flex shrink-0 items-center justify-center rounded-[4px] font-mono text-[9px] font-medium leading-none`}
        style={{ backgroundColor: monogram.bg, color: monogram.fg }}
      >
        {monogram.label}
      </span>
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} inline-flex shrink-0 items-center justify-center rounded-[4px] border border-[var(--divider)] bg-[var(--surface-secondary)] font-mono text-[9px] font-medium leading-none text-[var(--secondary)]`}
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
