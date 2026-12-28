import { useEffect, useState } from 'react'

const CACHE_PREFIX = 'github-pr-list-v3:'
export const GITHUB_PR_CACHE_TTL = 30 * 60 * 1000
export const EXCLUDED_REPOS = ['storybookjs/storybook', 'checkstyle/checkstyle']

const EXCLUDED_SET = new Set(EXCLUDED_REPOS.map((r) => r.toLowerCase()))

const FRIENDLY_REPO_NAMES = {
  'adobe/react-spectrum': 'Adobe React Spectrum',
  'adobe/skills': 'Adobe Skills',
  'parcel-bundler/lightningcss': 'Lightning CSS',
  'mahimmehta05/nxtassignment': 'NXTAssignment',
  'choudharyjayesh668/quickquit': 'QuickQuit',
  'choudharyjayesh668/quickquit-website': 'QuickQuit Website',
  'choudharyjayesh668/monsoon-twin': 'Monsoon Twin',
  'choudharyjayesh668/zerohour': 'ZEROHOUR',
  'choudharyjayesh668/j-drive': 'J-Drive',
  'choudharyjayesh668/voltdex': 'VoltDex',
  'choudharyjayesh668/speakfree': 'SpeakFree',
  'choudharyjayesh668/speakfree-website': 'SpeakFree Website',
  'choudharyjayesh668/jiludb': 'JiluDB',
  'choudharyjayesh668/portfolio': 'Portfolio',
}

// Share one in-flight request across OpenSource and Coding Activity.
const inflightRequests = new Map()

function readCache(username) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${username}`) || 'null')
    if (cached?.data && Array.isArray(cached.data.items)) return cached
    return null
  } catch {
    return null
  }
}

export function getCachedGithubPullRequests(username) {
  const cached = readCache(username)
  return cached ? { ...cached, fresh: Date.now() - cached.fetchedAt < GITHUB_PR_CACHE_TTL } : null
}

function getRepoFullName(repositoryUrl = '') {
  const parts = repositoryUrl.split('/')
  if (parts.length < 2) return ''
  return `${parts.at(-2)}/${parts.at(-1)}`
}

export function getPullRequestStatus(item) {
  if (item.pull_request?.merged_at) return 'Merged'
  if (item.state === 'open' && item.draft) return 'Draft'
  if (item.state === 'open') return 'Open'
  return 'Closed without merge'
}

export function summarizePullRequests(items) {
  const empty = () => ({ total: 0, merged: 0, open: 0, draft: 0, closedUnmerged: 0 })
  const all = empty()
  const external = empty()
  const personal = empty()

  for (const item of items) {
    const buckets = [all, item.isExternal ? external : personal]
    for (const bucket of buckets) {
      bucket.total += 1
      if (item.status === 'Merged') bucket.merged += 1
      else if (item.status === 'Draft') bucket.draft += 1
      else if (item.status === 'Open') bucket.open += 1
      else bucket.closedUnmerged += 1
    }
  }

  return { all, external, personal }
}

function normalizePullRequest(item, username) {
  const repoFullName = getRepoFullName(item.repository_url)
  const lowerFull = repoFullName.toLowerCase()
  const [owner = '', repoName = repoFullName] = repoFullName.split('/')
  const isExternal = Boolean(owner) && owner.toLowerCase() !== username.toLowerCase()

  return {
    id: item.id,
    repoFullName,
    repoOwner: owner,
    repoName,
    displayRepo: FRIENDLY_REPO_NAMES[lowerFull] || (isExternal ? repoFullName : repoName),
    number: item.number,
    prLabel: `#${item.number}`,
    title: item.title,
    url: item.html_url,
    createdAt: item.created_at,
    isExternal,
    status: getPullRequestStatus(item),
  }
}

export function buildGithubPrSearchQuery(username) {
  const exclusions = EXCLUDED_REPOS.map((repo) => `-repo:${repo}`).join(' ')
  return `is:pr is:public author:${username} ${exclusions}`
}

async function fetchSearchPage(query, page, signal) {
  const params = new URLSearchParams({
    q: query,
    sort: 'created',
    order: 'desc',
    per_page: '100',
    page: String(page),
  })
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
        : 'GitHub pull request data is unavailable',
    )
  }

  const payload = await response.json()
  if (payload.incomplete_results || !Array.isArray(payload.items)) {
    throw new Error('GitHub returned incomplete pull request data')
  }
  return payload
}

export async function fetchGithubPullRequests(username, { force = false } = {}) {
  const key = username.toLowerCase()
  if (!force && inflightRequests.has(key)) {
    return inflightRequests.get(key)
  }

  const promise = (async () => {
    const query = buildGithubPrSearchQuery(username)
    const rawItems = []
    let page = 1
    let totalCount = 0

    // GitHub Search API caps accessible results at 1,000 items (10 pages of 100).
    while (page <= 10) {
      const payload = await fetchSearchPage(query, page)
      totalCount = payload.total_count
      rawItems.push(...payload.items)
      if (payload.items.length < 100 || rawItems.length >= totalCount) break
      page += 1
    }

    const items = rawItems
      .filter((item) => !EXCLUDED_SET.has(getRepoFullName(item.repository_url).toLowerCase()))
      .map((item) => normalizePullRequest(item, username))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

    const stats = summarizePullRequests(items)
    const result = {
      data: { items, stats, truncated: totalCount > 1000 },
      fetchedAt: Date.now(),
    }

    try {
      localStorage.setItem(`${CACHE_PREFIX}${username}`, JSON.stringify(result))
    } catch {
      // Keep live result usable when browser storage is unavailable.
    }

    return result
  })()

  inflightRequests.set(key, promise)
  try {
    return await promise
  } finally {
    inflightRequests.delete(key)
  }
}

export function getGithubPrSearchUrl(username) {
  return `https://github.com/pulls?q=${encodeURIComponent(buildGithubPrSearchQuery(username))}`
}

export function useGithubPullRequests(username) {
  const [state, setState] = useState(() => {
    const cached = getCachedGithubPullRequests(username)
    return {
      result: cached,
      loading: !cached,
      error: null,
    }
  })
  const [refreshTick, setRefreshTick] = useState(0)

  useEffect(() => {
    let active = true
    const cached = getCachedGithubPullRequests(username)

    if (cached?.fresh && refreshTick === 0) {
      setState({ result: cached, loading: false, error: null })
      return undefined
    }

    setState((prev) => ({
      result: cached || prev.result,
      loading: !cached && !prev.result,
      error: null,
    }))

    fetchGithubPullRequests(username, { force: refreshTick > 0 })
      .then((next) => {
        if (!active) return
        setState({ result: { ...next, fresh: true }, loading: false, error: null })
      })
      .catch((err) => {
        if (!active) return
        setState((prev) => ({
          result: cached || prev.result,
          loading: false,
          error: err.message || 'Unable to load pull requests',
        }))
      })

    const delay = cached?.fresh
      ? GITHUB_PR_CACHE_TTL - (Date.now() - cached.fetchedAt)
      : GITHUB_PR_CACHE_TTL
    const timer = window.setTimeout(() => setRefreshTick((n) => n + 1), Math.max(delay, 60_000))

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [username, refreshTick])

  return {
    ...state,
    retry: () => setRefreshTick((n) => n + 1),
  }
}
