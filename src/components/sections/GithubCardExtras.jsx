import { getGithubPrSearchUrl, useGithubPullRequests } from '@/lib/githubPullRequestStats'
import { SITE } from '@/lib/portfolioData'

function formatCount(count) {
  return new Intl.NumberFormat('en-US').format(count)
}

function formatUpdatedTime(timestamp) {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('en-GB', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

function formatBreakdown(bucket) {
  const parts = [
    `${formatCount(bucket.merged)} merged`,
    `${formatCount(bucket.open)} open`,
    `${formatCount(bucket.draft)} draft`,
  ]
  if (bucket.closed > 0) parts.push(`${formatCount(bucket.closed)} closed`)
  return parts.join(' · ')
}

export function GithubPullRequestStats() {
  const username = SITE.githubUsername
  const { result, loading, refreshing, error, lastUpdatedAt, refresh } =
    useGithubPullRequests(username)
  const stats = result?.data?.stats
  const all = stats?.all
  const external = stats?.external
  const privateCount = result?.data?.privateCount
  const searchUrl = getGithubPrSearchUrl(username)
  const updatedTime = formatUpdatedTime(lastUpdatedAt)

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={searchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-[10px] border border-[var(--divider)] bg-[var(--surface-secondary)] px-3.5 py-3 transition-colors hover:border-[var(--control-border)]"
        >
          <p className="font-mono text-[12px] text-[var(--muted-ink)]">Public PRs</p>
          <p className="mt-1 font-sans text-[28px] font-semibold leading-none tracking-tight tabular-nums text-[var(--ink)]">
            {all ? formatCount(all.total) : loading ? '…' : '—'}
          </p>
          <p className="mt-1.5 font-mono text-[12px] text-[var(--secondary)]">
            {all ? formatBreakdown(all) : 'Excl. Storybook & Checkstyle'}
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
            {external ? formatBreakdown(external) : 'Excl. Storybook & Checkstyle'}
          </p>
        </a>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[var(--muted-ink)]">
        <span>
          {result
            ? `Updated ${updatedTime}${refreshing ? ' · Refreshing…' : ''}${
                privateCount ? ` · +${formatCount(privateCount)} private` : ''
              }`
            : error
              ? 'GitHub API unavailable.'
              : 'Loading live PR counts…'}
        </span>
        {error && (
          <button type="button" onClick={refresh} className="text-[var(--link)] hover:underline">
            Retry
          </button>
        )}
      </div>
    </div>
  )
}
