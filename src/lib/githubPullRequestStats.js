const CACHE_PREFIX = 'github-pr-stats-v1:'
export const GITHUB_PR_STATS_CACHE_TTL = 30 * 60 * 1000

function readCache(username) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${username}`) || 'null')
    return cached && cached.data ? cached : null
  } catch {
    return null
  }
}

export function getCachedGithubPullRequestStats(username) {
  const cached = readCache(username)
  return cached ? { ...cached, fresh: Date.now() - cached.fetchedAt < GITHUB_PR_STATS_CACHE_TTL } : null
}

async function searchCount(query, signal) {
  const params = new URLSearchParams({ q: query, per_page: '1' })
  const response = await fetch(`https://api.github.com/search/issues?${params}`, {
    signal,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  })

  if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? 'GitHub API rate limit reached' : 'GitHub PR statistics are unavailable')
  const payload = await response.json()
  if (payload.incomplete_results || !Number.isSafeInteger(payload.total_count) || payload.total_count < 0) {
    throw new Error('GitHub returned incomplete PR statistics')
  }
  return payload.total_count
}

export async function fetchGithubPullRequestStats(username, signal) {
  const [total, merged] = await Promise.all([
    searchCount(`author:${username} type:pr is:public`, signal),
    searchCount(`author:${username} type:pr is:public is:merged`, signal),
  ])
  if (merged > total) throw new Error('GitHub returned inconsistent PR statistics')

  const result = { data: { total, merged }, fetchedAt: Date.now() }
  try {
    localStorage.setItem(`${CACHE_PREFIX}${username}`, JSON.stringify(result))
  } catch {
    // Keep the live result usable when browser storage is unavailable.
  }
  return result
}
