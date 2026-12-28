import { useCallback, useEffect, useState } from 'react'
import {
  EXCLUDED_REPOS,
  buildGithubPrSearchQuery,
  fetchAllPublicPullRequests,
  parseRateLimitResetMs,
  processGithubPrItems,
  summarizePullRequests,
} from './githubPullRequestCore.js'

export { EXCLUDED_REPOS, buildGithubPrSearchQuery, summarizePullRequests }

const CACHE_PREFIX = 'github-pr-list-v4:'
export const GITHUB_PR_POLL_INTERVAL = 60 * 1000
const FOCUS_REVALIDATE_COOLDOWN = 10 * 1000

const inflightRequests = new Map()
const stores = new Map()

function readCache(username) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${username.toLowerCase()}`) || 'null')
    if (cached?.data && Array.isArray(cached.data.items) && cached.data.stats) {
      return cached
    }
    return null
  } catch {
    return null
  }
}

function writeCache(username, result) {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${username.toLowerCase()}`, JSON.stringify(result))
  } catch {
    // Keep live result usable when browser storage is unavailable.
  }
}

export function getCachedGithubPullRequests(username) {
  const cached = readCache(username)
  if (!cached) return null
  return {
    ...cached,
    fresh: Date.now() - cached.fetchedAt < GITHUB_PR_POLL_INTERVAL,
  }
}

export function getGithubPrSearchUrl(username) {
  return `https://github.com/pulls?q=${encodeURIComponent(buildGithubPrSearchQuery(username))}`
}

async function fetchFromServerlessApi(username) {
  const response = await fetch(`/api/github-prs?username=${encodeURIComponent(username)}`, {
    headers: { Accept: 'application/json' },
  })
  const contentType = response.headers?.get?.('content-type') || ''

  if (response.status === 429) {
    const payload = contentType.includes('application/json') ? await response.json().catch(() => null) : null
    const error = new Error('GitHub API rate limit reached')
    error.status = 429
    error.isRateLimit = true
    error.resetAt = payload?.resetAt || parseRateLimitResetMs(response.headers)
    throw error
  }

  if (!response.ok || !contentType.includes('application/json')) {
    return null
  }

  const payload = await response.json()
  if (!Array.isArray(payload?.items) || !payload?.stats) {
    return null
  }

  return {
    data: {
      items: payload.items,
      stats: payload.stats,
      truncated: Boolean(payload.truncated),
      privateCount: typeof payload.privateCount === 'number' ? payload.privateCount : null,
    },
    fetchedAt: payload.fetchedAt || Date.now(),
  }
}

export async function fetchGithubPullRequests(username, { force = false, useApiRoute } = {}) {
  const key = username.toLowerCase()
  if (!force && inflightRequests.has(key)) {
    return inflightRequests.get(key)
  }

  // Only hit /api/github-prs in production builds (Vercel serverless) so dev avoids HTML 404s.
  const shouldTryApi =
    typeof useApiRoute === 'boolean' ? useApiRoute : Boolean(import.meta.env?.PROD)

  const promise = (async () => {
    let result = null

    if (shouldTryApi) {
      try {
        result = await fetchFromServerlessApi(username)
      } catch (err) {
        if (err?.isRateLimit) throw err
        result = null
      }
    }

    if (!result) {
      const live = await fetchAllPublicPullRequests(username)
      // Re-run normalization guard only if raw items leaked; fetchAllPublicPullRequests already normalizes.
      result = {
        data: {
          items: live.items,
          stats: live.stats,
          truncated: live.truncated,
          privateCount: null,
        },
        fetchedAt: live.fetchedAt,
      }
    }

    writeCache(username, result)
    return result
  })()

  inflightRequests.set(key, promise)
  try {
    return await promise
  } finally {
    inflightRequests.delete(key)
  }
}

function createStore(username) {
  const cached = getCachedGithubPullRequests(username)
  const store = {
    username,
    snapshot: {
      result: cached,
      loading: !cached,
      refreshing: false,
      error: null,
      isRateLimited: false,
      rateLimitedUntil: null,
      lastUpdatedAt: cached?.fetchedAt || null,
    },
    listeners: new Set(),
    pollTimer: null,
    teardownEvents: null,
    hasTriggeredInitialFetch: false,
  }

  function emit() {
    for (const listener of store.listeners) {
      listener(store.snapshot)
    }
  }

  function updateSnapshot(patch) {
    store.snapshot = { ...store.snapshot, ...patch }
    emit()
  }

  function clearPollTimer() {
    if (store.pollTimer !== null) {
      window.clearTimeout(store.pollTimer)
      store.pollTimer = null
    }
  }

  function scheduleNextPoll() {
    clearPollTimer()
    if (store.listeners.size === 0 || document.visibilityState !== 'visible') return

    const now = Date.now()
    const rateWait =
      store.snapshot.rateLimitedUntil && store.snapshot.rateLimitedUntil > now
        ? store.snapshot.rateLimitedUntil - now
        : 0
    const delay = Math.max(GITHUB_PR_POLL_INTERVAL, rateWait)

    store.pollTimer = window.setTimeout(() => {
      if (document.visibilityState === 'visible') {
        void runFetch({ force: false })
      }
    }, delay)
  }

  async function runFetch({ force = false } = {}) {
    const now = Date.now()
    if (!force && store.snapshot.rateLimitedUntil && store.snapshot.rateLimitedUntil > now) {
      scheduleNextPoll()
      return
    }

    const hasData = Boolean(store.snapshot.result)
    updateSnapshot({
      loading: !hasData,
      refreshing: true,
      error: force ? null : store.snapshot.error,
    })

    try {
      const next = await fetchGithubPullRequests(store.username, { force })
      updateSnapshot({
        result: { ...next, fresh: true },
        loading: false,
        refreshing: false,
        error: null,
        isRateLimited: false,
        rateLimitedUntil: null,
        lastUpdatedAt: next.fetchedAt,
      })
    } catch (err) {
      const isRateLimit = Boolean(err?.isRateLimit)
      const rateLimitedUntil = isRateLimit
        ? err.resetAt || Date.now() + GITHUB_PR_POLL_INTERVAL
        : store.snapshot.rateLimitedUntil
      updateSnapshot({
        loading: false,
        refreshing: false,
        error: err?.message || 'Unable to load pull requests',
        isRateLimited: isRateLimit,
        rateLimitedUntil,
      })
    } finally {
      scheduleNextPoll()
    }
  }

  function start() {
    if (store.teardownEvents) return

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const last = store.snapshot.lastUpdatedAt || 0
        if (Date.now() - last >= FOCUS_REVALIDATE_COOLDOWN) {
          void runFetch({ force: false })
        } else {
          scheduleNextPoll()
        }
      } else {
        clearPollTimer()
      }
    }

    const handleFocus = () => {
      if (document.visibilityState !== 'visible') return
      const last = store.snapshot.lastUpdatedAt || 0
      if (Date.now() - last >= FOCUS_REVALIDATE_COOLDOWN) {
        void runFetch({ force: false })
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)

    store.teardownEvents = () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
      clearPollTimer()
      store.teardownEvents = null
    }

    // Immediate background revalidation on first mount (preserving cached data).
    if (!store.hasTriggeredInitialFetch) {
      store.hasTriggeredInitialFetch = true
      void runFetch({ force: false })
    } else if (document.visibilityState === 'visible') {
      scheduleNextPoll()
    }
  }

  function stopIfIdle() {
    if (store.listeners.size > 0) return
    store.teardownEvents?.()
    store.hasTriggeredInitialFetch = false
  }

  store.subscribe = (listener) => {
    store.listeners.add(listener)
    start()
    listener(store.snapshot)
    return () => {
      store.listeners.delete(listener)
      stopIfIdle()
    }
  }

  store.refresh = () => runFetch({ force: true })
  return store
}

function getStore(username) {
  const key = username.toLowerCase()
  if (!stores.has(key)) {
    stores.set(key, createStore(username))
  }
  return stores.get(key)
}

export function useGithubPullRequests(username) {
  const [snapshot, setSnapshot] = useState(() => getStore(username).snapshot)

  useEffect(() => {
    const store = getStore(username)
    return store.subscribe(setSnapshot)
  }, [username])

  const refresh = useCallback(() => getStore(username).refresh(), [username])

  return {
    ...snapshot,
    refresh,
    retry: refresh,
  }
}

export { processGithubPrItems }
