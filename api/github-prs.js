import { fetchAllPublicPullRequests } from '../src/lib/githubPullRequestCore.js'

const DEFAULT_USERNAME = 'choudharyjayesh668'
const VALID_USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/

async function fetchAnonymousPrivateCount(username, token) {
  const query = `is:pr is:private author:${username}`
  const params = new URLSearchParams({ q: query, per_page: '1' })
  const response = await fetch(`https://api.github.com/search/issues?${params}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: `Bearer ${token}`,
    },
  })
  if (!response.ok) return null
  const payload = await response.json()
  return Number.isFinite(payload?.total_count) ? payload.total_count : null
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const rawUsername = typeof req.query?.username === 'string' ? req.query.username.trim() : DEFAULT_USERNAME
  const username = VALID_USERNAME_RE.test(rawUsername) ? rawUsername : DEFAULT_USERNAME
  const token = process.env.GITHUB_TOKEN || ''
  const includePrivateCounts = process.env.ENABLE_PRIVATE_PR_COUNTS === 'true' && Boolean(token)

  try {
    const data = await fetchAllPublicPullRequests(username, { token })

    let privateCount = null
    if (includePrivateCounts) {
      try {
        privateCount = await fetchAnonymousPrivateCount(username, token)
      } catch {
        privateCount = null
      }
    }

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
    return res.status(200).json({
      items: data.items,
      stats: data.stats,
      truncated: data.truncated,
      privateCount,
      fetchedAt: data.fetchedAt,
    })
  } catch (err) {
    if (err?.isRateLimit) {
      const retrySeconds = err.resetAt
        ? Math.max(10, Math.ceil((err.resetAt - Date.now()) / 1000))
        : 60
      res.setHeader('Retry-After', String(retrySeconds))
      return res.status(429).json({
        error: 'GitHub API rate limit reached',
        resetAt: err.resetAt || Date.now() + retrySeconds * 1000,
      })
    }
    return res.status(502).json({
      error: err?.message || 'Unable to fetch GitHub pull requests',
    })
  }
}
