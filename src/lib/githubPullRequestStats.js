const CACHE_PREFIX = 'github-pr-stats-v2:'
export const GITHUB_PR_STATS_CACHE_TTL = 30 * 60 * 1000

function readCache(username) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${username}`) || 'null')
    return cached?.data?.all ? cached : null
  } catch {
    return null
  }
}

export function getCachedGithubPullRequestStats(username) {
  const cached = readCache(username)
  return cached ? { ...cached, fresh: Date.now() - cached.fetchedAt < GITHUB_PR_STATS_CACHE_TTL } : null
}

function summarizePullRequests(items, username) {
  const ownerLower = username.toLowerCase()
  const all = { total: 0, merged: 0, open: 0, closedUnmerged: 0 }
  const external = { total: 0, merged: 0, openForReview: 0, draft: 0, closedUnmerged: 0 }

  for (const item of items) {
    const isMerged = Boolean(item.pull_request?.merged_at)
    const isOpen = item.state === 'open'
    const isDraft = Boolean(item.draft)
    const repoParts = (item.repository_url || '').split('/')
    const repoOwner = (repoParts.at(-2) || '').toLowerCase()
    const isExternal = Boolean(repoOwner) && repoOwner !== ownerLower

    all.total += 1
    if (isMerged) all.merged += 1
    else if (isOpen) all.open += 1
    else all.closedUnmerged += 1

    if (isExternal) {
      external.total += 1
      if (isMerged) external.merged += 1
      else if (isOpen && isDraft) external.draft += 1
      else if (isOpen) external.openForReview += 1
      else external.closedUnmerged += 1
    }
  }

  return { all, external }
}

async function fetchSearch(query, perPage, signal) {
  const params = new URLSearchParams({ q: query, per_page: String(perPage) })
  const response = await fetch(`https://api.github.com/search/issues?${params}`, {
    signal,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  })

  if (!response.ok) {
    throw new Error(
      response.status === 403 || response.status === 429
        ? 'GitHub API rate limit reached'
        : 'GitHub PR statistics are unavailable',
    )
  }
  const payload = await response.json()
  if (payload.incomplete_results || !Number.isSafeInteger(payload.total_count) || payload.total_count < 0) {
    throw new Error('GitHub returned incomplete PR statistics')
  }
  return payload
}

export async function fetchGithubPullRequestStats(username, signal) {
  const payload = await fetchSearch(`author:${username} type:pr is:public`, 100, signal)

  let data
  if (Array.isArray(payload.items) && payload.items.length === payload.total_count) {
    data = summarizePullRequests(payload.items, username)
  } else {
    // Fallback when account exceeds 100 public PRs: use exact search totals with is:merged.
    const [mergedAll, openAll, extPayload] = await Promise.all([
      fetchSearch(`author:${username} type:pr is:public is:merged`, 1, signal),
      fetchSearch(`author:${username} type:pr is:public is:open`, 1, signal),
      fetchSearch(`author:${username} type:pr is:public -user:${username}`, 100, signal),
    ])
    data = {
      all: {
        total: payload.total_count,
        merged: mergedAll.total_count,
        open: openAll.total_count,
        closedUnmerged: Math.max(0, payload.total_count - mergedAll.total_count - openAll.total_count),
      },
      external:
        Array.isArray(extPayload.items) && extPayload.items.length === extPayload.total_count
          ? summarizePullRequests(extPayload.items, username).external
          : null,
    }
  }

  const result = { data, fetchedAt: Date.now() }
  try {
    localStorage.setItem(`${CACHE_PREFIX}${username}`, JSON.stringify(result))
  } catch {
    // Keep live result usable when browser storage is unavailable.
  }
  return result
}
