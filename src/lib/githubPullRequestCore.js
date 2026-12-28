export const EXCLUDED_REPOS = ['storybookjs/storybook', 'checkstyle/checkstyle']

const EXCLUDED_SET = new Set(EXCLUDED_REPOS.map((repo) => repo.toLowerCase()))

export const FRIENDLY_REPO_NAMES = {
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

// Concise plain-language overrides for a few notable PR titles; all new PRs auto-format cleanly.
const SHORT_TITLE_OVERRIDES = {
  'adobe/react-spectrum#11126': 'Fixed accessibility in custom input fields',
  'choudharyjayesh668/quickquit#33': 'Fixed a crash when minimising Settings',
}

const CONVENTIONAL_PREFIX_RE = /^(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(?:\([^)]+\))?!?:\s*/i

export function getRepoFullName(item) {
  if (typeof item?.repoFullName === 'string' && item.repoFullName.includes('/')) {
    return item.repoFullName
  }
  const repositoryUrl = item?.repository_url || ''
  const parts = repositoryUrl.split('/').filter(Boolean)
  if (parts.length >= 2) {
    return `${parts.at(-2)}/${parts.at(-1)}`
  }
  const htmlUrl = item?.html_url || ''
  const match = htmlUrl.match(/github\.com\/([^/]+\/[^/]+)\/pull\/\d+/i)
  return match ? match[1] : ''
}

export function getPullRequestStatus(item) {
  if (item?.pull_request?.merged_at || item?.merged_at || item?.merged === true) {
    return 'Merged'
  }
  if (item?.state === 'open') {
    return item?.draft ? 'Draft' : 'Open'
  }
  return 'Closed'
}

export function formatShortPrTitle(repoKey, originalTitle = '') {
  if (SHORT_TITLE_OVERRIDES[repoKey]) {
    return SHORT_TITLE_OVERRIDES[repoKey]
  }
  const cleaned = originalTitle.replace(CONVENTIONAL_PREFIX_RE, '').trim()
  if (!cleaned) return originalTitle.trim()
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
}

export function summarizePullRequests(items) {
  const empty = () => ({ total: 0, merged: 0, open: 0, draft: 0, closed: 0 })
  const all = empty()
  const personal = empty()
  const external = empty()

  for (const item of items) {
    const buckets = [all, item.isExternal ? external : personal]
    for (const bucket of buckets) {
      bucket.total += 1
      if (item.status === 'Merged') bucket.merged += 1
      else if (item.status === 'Open') bucket.open += 1
      else if (item.status === 'Draft') bucket.draft += 1
      else bucket.closed += 1
    }
  }

  return { all, personal, external }
}

export function deduplicatePullRequests(items) {
  const seenIds = new Set()
  const seenKeys = new Set()
  const unique = []

  for (const item of items) {
    const idKey = item.id !== undefined && item.id !== null ? String(item.id) : null
    const repoNumberKey = item.key || `${String(item.repoFullName || '').toLowerCase()}#${item.number}`

    if ((idKey && seenIds.has(idKey)) || (repoNumberKey !== '#' && seenKeys.has(repoNumberKey))) {
      continue
    }
    if (idKey) seenIds.add(idKey)
    if (repoNumberKey !== '#') seenKeys.add(repoNumberKey)
    unique.push(item)
  }

  return unique
}

export function normalizePullRequest(item, username) {
  const repoFullName = getRepoFullName(item)
  const lowerFull = repoFullName.toLowerCase()
  const [owner = '', repoName = repoFullName] = repoFullName.split('/')
  const isExternal = Boolean(owner) && owner.toLowerCase() !== String(username).toLowerCase()
  const status = getPullRequestStatus(item)
  const repoKey = `${lowerFull}#${item.number}`
  const mergedAt = item.pull_request?.merged_at || item.merged_at || null
  const closedAt = item.closed_at || null
  const createdAt = item.created_at || ''
  const updatedAt = item.updated_at || createdAt

  const displayDate =
    status === 'Merged'
      ? mergedAt || createdAt
      : status === 'Closed'
        ? closedAt || updatedAt || createdAt
        : createdAt

  const originalTitle = String(item.title || '').trim()

  return {
    id: item.id,
    key: repoKey,
    repoFullName,
    repoOwner: owner,
    repoName,
    displayRepo: FRIENDLY_REPO_NAMES[lowerFull] || (isExternal ? repoFullName : repoName),
    number: item.number,
    prLabel: `#${item.number}`,
    title: formatShortPrTitle(repoKey, originalTitle),
    originalTitle,
    url: item.html_url,
    createdAt,
    updatedAt,
    mergedAt,
    closedAt,
    displayDate,
    isExternal,
    status,
  }
}

export function buildGithubPrSearchQuery(username) {
  const exclusions = EXCLUDED_REPOS.map((repo) => `-repo:${repo}`).join(' ')
  return `is:pr is:public author:${username} ${exclusions}`
}

export function parseRateLimitResetMs(headers, fallbackMs = 60_000) {
  const retryAfter = headers?.get?.('retry-after')
  if (retryAfter) {
    const seconds = Number(retryAfter)
    if (Number.isFinite(seconds) && seconds > 0) {
      return Date.now() + seconds * 1000
    }
  }
  const reset = headers?.get?.('x-ratelimit-reset')
  if (reset) {
    const epochSeconds = Number(reset)
    if (Number.isFinite(epochSeconds) && epochSeconds > 0) {
      const target = epochSeconds * 1000
      if (target > Date.now()) return target
    }
  }
  return Date.now() + fallbackMs
}

export function processGithubPrItems(rawItems, username) {
  const normalized = rawItems
    .filter((item) => !EXCLUDED_SET.has(getRepoFullName(item).toLowerCase()))
    .map((item) => normalizePullRequest(item, username))

  const items = deduplicatePullRequests(normalized).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )

  return {
    items,
    stats: summarizePullRequests(items),
  }
}

export async function fetchAllPublicPullRequests(
  username,
  { fetchImpl = fetch, token = '', signal } = {},
) {
  const query = buildGithubPrSearchQuery(username)
  const rawItems = []
  let page = 1
  let totalCount = 0

  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  // GitHub Search API caps accessible results at 1,000 items (10 pages of 100).
  while (page <= 10) {
    const params = new URLSearchParams({
      q: query,
      sort: 'created',
      order: 'desc',
      per_page: '100',
      page: String(page),
    })

    const response = await fetchImpl(`https://api.github.com/search/issues?${params}`, {
      signal,
      headers,
    })

    if (!response.ok) {
      const remaining = response.headers?.get?.('x-ratelimit-remaining')
      const isRateLimit = response.status === 429 || (response.status === 403 && remaining === '0') || response.status === 403
      const error = new Error(
        isRateLimit
          ? 'GitHub API rate limit reached'
          : 'GitHub pull request data is unavailable',
      )
      error.status = response.status
      error.isRateLimit = isRateLimit
      error.resetAt = isRateLimit ? parseRateLimitResetMs(response.headers) : null
      throw error
    }

    const payload = await response.json()
    if (payload.incomplete_results || !Array.isArray(payload.items)) {
      const error = new Error('GitHub returned incomplete pull request data')
      error.isIncomplete = true
      throw error
    }

    totalCount = payload.total_count
    rawItems.push(...payload.items)

    if (payload.items.length < 100 || rawItems.length >= totalCount) break
    page += 1
  }

  const processed = processGithubPrItems(rawItems, username)
  return {
    ...processed,
    truncated: totalCount > 1000,
    fetchedAt: Date.now(),
  }
}
