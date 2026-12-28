import { getGithubPrSearchUrl, useGithubPullRequests } from '@/lib/githubPullRequestStats'
import { SITE } from '@/lib/portfolioData'

function formatCount(count) {
  return new Intl.NumberFormat('en-US').format(count)
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function GithubPullRequestStats() {
  const username = SITE.githubUsername
  const { result, loading, error, retry } = useGithubPullRequests(username)
  const stats = result?.data?.stats
  const all = stats?.all
  const external = stats?.external
  const searchUrl = getGithubPrSearchUrl(username)

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3.5 py-3 transition-colors hover:border-[var(--control-border)]"
        >
          <p className="font-mono text-[12px] text-[var(--muted-ink)]">Filtered PRs (all)</p>
          <p className="mt-1 font-sans text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink)]">
            {all ? formatCount(all.total) : loading ? '…' : '—'}
          </p>
          <p className="mt-1.5 font-mono text-[12px] text-[var(--secondary)]">
            {all
              ? `${formatCount(all.merged)} merged · ${formatCount(all.open)} open · ${formatCount(all.draft)} draft`
              : 'Excl. Storybook & Checkstyle'}
          </p>
        </a>

        <a
          href={`${searchUrl}%20-user%3A${encodeURIComponent(username)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3.5 py-3 transition-colors hover:border-[var(--control-border)]"
        >
          <p className="font-mono text-[12px] text-[var(--muted-ink)]">External PRs</p>
          <p className="mt-1 font-sans text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink)]">
            {external ? formatCount(external.total) : loading ? '…' : '—'}
          </p>
          <p className="mt-1.5 font-mono text-[12px] text-[var(--secondary)]">
            {external
              ? `${formatCount(external.merged)} merged · ${formatCount(external.open)} open · ${formatCount(external.draft)} draft`
              : 'Excl. Storybook & Checkstyle'}
          </p>
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[var(--muted-ink)]">
        <span>
          {result
            ? `Excl. Storybook & Checkstyle · Cached ${formatDate(result.fetchedAt)}${all?.closedUnmerged ? ` · ${all.closedUnmerged} closed` : ''}`
            : error
              ? 'GitHub API unavailable.'
              : 'Loading live PR counts…'}
        </span>
        {error && (
          <button type="button" onClick={retry} className="text-[var(--link)] hover:underline">
            Retry
          </button>
        )}
      </div>
    </div>
  )
}
