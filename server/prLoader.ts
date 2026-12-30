import type {
  PullRequestCounts,
  PullRequestItem,
  PullRequestPayload,
  PullRequestStatus,
} from '../src/types/portfolio.js';
import { PR_SNAPSHOT_DATE, PR_SNAPSHOT_ITEMS } from '../src/data/prsSnapshot.js';

export const PR_AUTHOR = 'choudharyjayesh668';
export const PR_CACHE_TTL_MS = 15 * 60 * 1000;

export interface RawGitHubSearchItem {
  number: number;
  title: string;
  html_url: string;
  state: 'open' | 'closed' | string;
  draft?: boolean;
  created_at: string;
  repository_url?: string;
  repository_full_name?: string;
  private?: boolean;
  fork_parent_full_name?: string | null;
  pull_request?: {
    merged_at?: string | null;
    merged?: boolean;
  };
  merged?: boolean;
  merged_at?: string | null;
}

export interface GitHubSearchResponse {
  total_count: number;
  incomplete_results?: boolean;
  items: RawGitHubSearchItem[];
}

export type FetchLike = (
  input: string,
  init?: RequestInit
) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

const EXCLUDED_OWNERS = new Set(['storybookjs', 'checkstyle']);
const EXCLUDED_REPO_NAMES = new Set(['storybook', 'checkstyle']);

export function extractRepoFullName(item: RawGitHubSearchItem): string {
  if (item.repository_full_name) {
    return item.repository_full_name.trim();
  }
  if (item.repository_url) {
    const match = item.repository_url.match(/\/repos\/([^/]+\/[^/]+)$/);
    if (match) return match[1];
  }
  const urlMatch = item.html_url.match(/github\.com\/([^/]+\/[^/]+)\/pull\/\d+/i);
  return urlMatch ? urlMatch[1] : '';
}

export function isExcludedRepository(
  repoFullName: string,
  forkParentFullName?: string | null
): boolean {
  const check = (fullName: string | null | undefined): boolean => {
    if (!fullName) return false;
    const normalized = fullName.trim().toLowerCase();
    const [owner, name] = normalized.split('/');
    if (!owner || !name) return false;
    if (EXCLUDED_OWNERS.has(owner)) return true;
    if (EXCLUDED_REPO_NAMES.has(name)) return true;
    return false;
  };
  return check(repoFullName) || check(forkParentFullName);
}

export function normalizePullRequest(raw: RawGitHubSearchItem): PullRequestItem | null {
  if (raw.private) return null;
  const repo = extractRepoFullName(raw);
  if (!repo || isExcludedRepository(repo, raw.fork_parent_full_name)) {
    return null;
  }

  const mergedAt = raw.pull_request?.merged_at ?? raw.merged_at ?? null;
  const isMerged = Boolean(mergedAt) || raw.pull_request?.merged === true || raw.merged === true;

  let status: PullRequestStatus;
  if (isMerged) {
    status = 'merged';
  } else if (raw.state === 'open') {
    status = 'open';
  } else {
    status = 'closed';
  }

  const draft = status === 'open' && Boolean(raw.draft);

  return {
    repo,
    number: raw.number,
    title: raw.title,
    url: raw.html_url,
    createdAt: raw.created_at,
    mergedAt,
    status,
    draft,
  };
}

export function dedupeAndSortPullRequests(items: PullRequestItem[]): PullRequestItem[] {
  const byKey = new Map<string, PullRequestItem>();
  for (const item of items) {
    const key = `${item.repo.toLowerCase()}#${item.number}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, item);
      continue;
    }
    // Prefer merged status over closed/open if duplicate pages disagree.
    if (existing.status !== 'merged' && item.status === 'merged') {
      byKey.set(key, item);
    }
  }
  return [...byKey.values()].sort((a, b) => {
    const timeDiff = Date.parse(b.createdAt) - Date.parse(a.createdAt);
    if (timeDiff !== 0) return timeDiff;
    const repoDiff = a.repo.localeCompare(b.repo);
    if (repoDiff !== 0) return repoDiff;
    return b.number - a.number;
  });
}

export function computePullRequestCounts(items: PullRequestItem[]): PullRequestCounts {
  const counts: PullRequestCounts = { all: items.length, merged: 0, open: 0, closed: 0 };
  for (const item of items) {
    counts[item.status] += 1;
  }
  return counts;
}

export function pickFeaturedPullRequests(items: PullRequestItem[]): PullRequestPayload['featured'] {
  const findPr = (repo: string, number: number): PullRequestItem | null =>
    items.find((pr) => pr.repo.toLowerCase() === repo.toLowerCase() && pr.number === number) ?? null;

  const merged = findPr('adobe/react-spectrum', 11126);
  const related = [
    findPr('adobe/react-spectrum', 11193),
    findPr('adobe/skills', 1118),
  ].filter((pr): pr is PullRequestItem => pr !== null);

  return { merged, related };
}

export function buildPullRequestPayload(
  rawItems: RawGitHubSearchItem[],
  meta: {
    updatedAt: string | null;
    source: PullRequestPayload['source'];
    stale: boolean;
    complete: boolean;
    errorMessage?: string;
  }
): PullRequestPayload {
  const normalized = rawItems
    .map(normalizePullRequest)
    .filter((item): item is PullRequestItem => item !== null);
  const items = dedupeAndSortPullRequests(normalized);
  const counts = meta.complete ? computePullRequestCounts(items) : null;
  const featured = pickFeaturedPullRequests(items);

  return {
    updatedAt: meta.updatedAt,
    source: meta.source,
    stale: meta.stale,
    complete: meta.complete,
    counts,
    items,
    featured,
    ...(meta.errorMessage ? { errorMessage: meta.errorMessage } : {}),
  };
}

function buildSearchUrl(author: string, page: number, createdRange?: string): string {
  const qualifiers = [`type:pr`, `author:${author}`, `is:public`];
  if (createdRange) {
    qualifiers.push(`created:${createdRange}`);
  }
  const q = encodeURIComponent(qualifiers.join(' '));
  return `https://api.github.com/search/issues?q=${q}&sort=created&order=desc&per_page=100&page=${page}`;
}

function splitDateRange(startIso: string, endIso: string): [string, string] | null {
  const startMs = Date.parse(startIso);
  const endMs = Date.parse(endIso);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs - startMs < 24 * 60 * 60 * 1000) {
    return null;
  }
  const midMs = Math.floor((startMs + endMs) / 2);
  const midDate = new Date(midMs).toISOString().slice(0, 10);
  const nextDay = new Date(midMs + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  if (midDate <= startIso || nextDay > endIso) return null;
  return [`${startIso}..${midDate}`, `${nextDay}..${endIso}`];
}

async function fetchSearchRange(
  author: string,
  fetchFn: FetchLike,
  headers: Record<string, string>,
  createdRange?: string
): Promise<{ items: RawGitHubSearchItem[]; complete: boolean }> {
  const firstRes = await fetchFn(buildSearchUrl(author, 1, createdRange), { headers });
  if (!firstRes.ok) {
    throw new Error(`GitHub search returned HTTP ${firstRes.status}`);
  }
  const firstBody = (await firstRes.json()) as GitHubSearchResponse;
  if (firstBody.incomplete_results) {
    throw new Error('GitHub search returned incomplete results');
  }

  // GitHub search caps results at 1,000 per query. Split by creation date if exceeded.
  if (firstBody.total_count > 1000) {
    const start = createdRange ? createdRange.split('..')[0] : '2020-01-01';
    const end = createdRange
      ? createdRange.split('..')[1]
      : new Date().toISOString().slice(0, 10);
    const split = splitDateRange(start, end);
    if (!split) {
      return { items: firstBody.items, complete: false };
    }
    const left = await fetchSearchRange(author, fetchFn, headers, split[0]);
    const right = await fetchSearchRange(author, fetchFn, headers, split[1]);
    return {
      items: [...left.items, ...right.items],
      complete: left.complete && right.complete,
    };
  }

  const allItems = [...firstBody.items];
  const totalPages = Math.min(10, Math.ceil(firstBody.total_count / 100));

  for (let page = 2; page <= totalPages; page += 1) {
    const res = await fetchFn(buildSearchUrl(author, page, createdRange), { headers });
    if (!res.ok) {
      throw new Error(`GitHub search page ${page} returned HTTP ${res.status}`);
    }
    const body = (await res.json()) as GitHubSearchResponse;
    if (body.incomplete_results) {
      throw new Error('GitHub search returned incomplete results');
    }
    allItems.push(...body.items);
    if (body.items.length < 100) break;
  }

  return { items: allItems, complete: true };
}

export interface PullRequestLoaderOptions {
  author?: string;
  token?: string;
  ttlMs?: number;
  fetchFn?: FetchLike;
  now?: () => number;
  fallbackSnapshot?: {
    updatedAt: string;
    items: PullRequestItem[];
  } | null;
}

export function createPullRequestLoader(options: PullRequestLoaderOptions = {}) {
  const author = options.author ?? PR_AUTHOR;
  const ttlMs = options.ttlMs ?? PR_CACHE_TTL_MS;
  const fetchFn: FetchLike = options.fetchFn ?? ((url, init) => fetch(url, init));
  const now = options.now ?? (() => Date.now());
  const snapshot =
    options.fallbackSnapshot === undefined
      ? { updatedAt: PR_SNAPSHOT_DATE, items: PR_SNAPSHOT_ITEMS }
      : options.fallbackSnapshot;

  let cachedPayload: PullRequestPayload | null = null;
  let cachedAtMs = 0;

  return async function loadPullRequests(forceRefresh = false): Promise<PullRequestPayload> {
    const currentMs = now();
    if (!forceRefresh && cachedPayload && currentMs - cachedAtMs < ttlMs) {
      return { ...cachedPayload, source: 'cache', stale: false };
    }

    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'jayesh-choudhary-portfolio',
    };
    const token = options.token ?? process.env.GITHUB_TOKEN;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      const { items, complete } = await fetchSearchRange(author, fetchFn, headers);
      const payload = buildPullRequestPayload(items, {
        updatedAt: new Date(currentMs).toISOString(),
        source: 'live',
        stale: !complete,
        complete,
      });
      if (complete) {
        cachedPayload = payload;
        cachedAtMs = currentMs;
      }
      return payload;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to refresh pull requests';

      if (cachedPayload && cachedPayload.complete) {
        return {
          ...cachedPayload,
          source: 'cache',
          stale: true,
          errorMessage: message,
        };
      }

      if (snapshot && snapshot.items.length > 0) {
        const filtered = dedupeAndSortPullRequests(
          snapshot.items.filter((pr) => !isExcludedRepository(pr.repo))
        );
        return {
          updatedAt: snapshot.updatedAt,
          source: 'snapshot',
          stale: true,
          complete: true,
          counts: computePullRequestCounts(filtered),
          items: filtered,
          featured: pickFeaturedPullRequests(filtered),
          errorMessage: message,
        };
      }

      return {
        updatedAt: null,
        source: 'unavailable',
        stale: true,
        complete: false,
        counts: null,
        items: [],
        featured: { merged: null, related: [] },
        errorMessage: message,
      };
    }
  };
}

export const loadDefaultPullRequests = createPullRequestLoader();
