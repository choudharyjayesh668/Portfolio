import { useEffect, useRef, useState } from 'react'
import { ExternalLink, GitFork, GitPullRequest } from 'lucide-react'
import {
  fetchGithubPullRequestStats,
  getCachedGithubPullRequestStats,
  GITHUB_PR_STATS_CACHE_TTL,
} from '@/lib/githubPullRequestStats'

const username = 'choudharyjayesh668'
const contributions = {
  Nuxt: {
    pullRequest: 'https://github.com/nuxt/nuxt/pull/36886',
    fork: 'https://github.com/choudharyjayesh668/nuxt',
  },
  Biome: {
    pullRequest: 'https://github.com/biomejs/biome/pull/12999',
    fork: 'https://github.com/choudharyjayesh668/biome',
  },
}

function GithubMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-[15px] w-[15px] fill-current">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.23.49-2.7-.95-2.7-.95-.36-.92-.89-1.16-.89-1.16-.73-.5.06-.49.06-.49.8.06 1.22.82 1.22.82.72 1.21 1.88.86 2.34.66.07-.52.28-.86.51-1.06-1.78-.2-3.64-.89-3.64-3.96 0-.88.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82A7.65 7.65 0 0 1 8 4.35c.68 0 1.36.09 2 .27 1.53-1.03 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.87 3.76-3.65 3.96.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
    </svg>
  )
}

function formatCount(count) {
  return new Intl.NumberFormat('en-US').format(count)
}

export function GithubPullRequestStats() {
  const [result, setResult] = useState(() => getCachedGithubPullRequestStats(username))
  const [loading, setLoading] = useState(() => !getCachedGithubPullRequestStats(username)?.fresh)
  const [error, setError] = useState(false)
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    const cached = getCachedGithubPullRequestStats(username)
    if (cached) setResult(cached)

    const refresh = async () => {
      if (cached?.fresh && retry === 0) {
        setLoading(false)
        setError(false)
        return
      }
      setLoading(!cached)
      try {
        const next = await fetchGithubPullRequestStats(username, controller.signal)
        if (active) {
          setResult({ ...next, fresh: true })
          setError(false)
        }
      } catch (requestError) {
        if (active && requestError.name !== 'AbortError') setError(true)
      } finally {
        if (active) setLoading(false)
      }
    }

    refresh()
    const refreshDelay = cached?.fresh
      ? GITHUB_PR_STATS_CACHE_TTL - (Date.now() - cached.fetchedAt)
      : GITHUB_PR_STATS_CACHE_TTL
    const timer = window.setTimeout(() => setRetry((current) => current + 1), Math.max(refreshDelay, 1000))
    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [retry])

  return (
    <>
      {[
        ['Total Pull Requests', result?.data?.total],
        ['Merged Pull Requests', result?.data?.merged],
      ].map(([label, count]) => (
        <div key={label} className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-background)] px-3 py-2 text-center">
          <div className="font-['var(--font-dm-mono)'] text-[9px] uppercase tracking-wide text-[var(--theme-muted)] sm:text-[10px]">{label}</div>
          <div className="mt-0.5 font-['var(--font-cormorant)'] text-xl font-semibold leading-tight text-[var(--theme-text)]" aria-live="polite">
            {count === undefined ? (loading ? '…' : '—') : formatCount(count)}
          </div>
        </div>
      ))}
      {error && (
        <div role="status" className="col-span-full flex items-center justify-center gap-2 text-center font-['var(--font-dm-mono)'] text-[10px] text-[var(--theme-muted)]">
          <span>{result ? 'Showing cached pull request counts.' : 'Pull request counts are temporarily unavailable.'}</span>
          {!result && <button type="button" onClick={() => setRetry((current) => current + 1)} className="text-[var(--theme-accent)] hover:underline">Try again</button>}
        </div>
      )}
    </>
  )
}

export function OpenSourceContributions() {
  const [selected, setSelected] = useState(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (selected) dialogRef.current?.showModal()
  }, [selected])

  const closeDialog = () => {
    dialogRef.current?.close()
    setSelected(null)
  }

  return (
    <>
      {['Biome', 'Nuxt'].map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => setSelected(name)}
          className="group flex flex-col items-center justify-center rounded-lg border border-[var(--theme-border)] bg-[var(--theme-background)] px-3 py-2 text-center transition-colors hover:border-[#CBA35C]/60"
        >
          <span className="font-['var(--font-cormorant)'] text-2xl font-semibold leading-tight text-[var(--theme-text)]">{name}</span>
          <span className="mt-1 font-['var(--font-dm-mono)'] text-[10px] text-[var(--theme-accent)] underline decoration-[var(--theme-accent)]/50 underline-offset-2 transition-colors group-hover:decoration-[var(--theme-accent)]">View Details</span>
        </button>
      ))}

      <dialog
        ref={dialogRef}
        onClose={() => setSelected(null)}
        onClick={(event) => { if (event.target === event.currentTarget) closeDialog() }}
        aria-labelledby="open-source-dialog-title"
        className="fixed inset-0 m-auto w-[min(24rem,calc(100%-2rem))] rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-background)] p-5 text-[var(--theme-text)] shadow-2xl backdrop:bg-black/50"
      >
        {selected && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h3 id="open-source-dialog-title" className="font-['var(--font-cormorant)'] text-2xl font-semibold">{selected} contributions</h3>
              <button type="button" onClick={closeDialog} aria-label="Close details" className="rounded-md px-2 py-1 text-sm text-[var(--theme-muted)] hover:text-[var(--theme-text)]">✕</button>
            </div>
            <div className="space-y-2">
              {[
                ['Pull Request', contributions[selected].pullRequest, GitPullRequest],
                ['My Fork', contributions[selected].fork, GitFork],
              ].map(([label, href, Icon]) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-lg border border-[var(--theme-border)] px-3 py-2.5 transition-colors hover:border-[var(--theme-accent)]">
                  <span className="flex items-center gap-2 font-['var(--font-inter)'] text-sm"><GithubMark /><span>{label}</span></span>
                  <span className="flex items-center gap-1.5 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-accent)]"><Icon size={14} aria-hidden="true" />Open <ExternalLink size={12} aria-hidden="true" /></span>
                </a>
              ))}
            </div>
          </>
        )}
      </dialog>
    </>
  )
}
