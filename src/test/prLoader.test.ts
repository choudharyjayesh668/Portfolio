import { describe, expect, it, vi } from 'vitest';
import {
  buildPullRequestPayload,
  createPullRequestLoader,
  isExcludedRepository,
  type FetchLike,
  type RawGitHubSearchItem,
} from '../../server/prLoader';

function makeRawPr(overrides: Partial<RawGitHubSearchItem> = {}): RawGitHubSearchItem {
  return {
    number: 1,
    title: 'Sample PR',
    html_url: 'https://github.com/choudharyjayesh668/voltdex/pull/1',
    repository_url: 'https://api.github.com/repos/choudharyjayesh668/voltdex',
    state: 'closed',
    draft: false,
    created_at: '2026-12-28T10:00:00Z',
    pull_request: { merged_at: '2026-12-28T12:00:00Z' },
    ...overrides,
  };
}

describe('PR exclusion and normalization rules', () => {
  it('excludes Storybook and Checkstyle repos and their forks by identity', () => {
    expect(isExcludedRepository('storybookjs/storybook')).toBe(true);
    expect(isExcludedRepository('choudharyjayesh668/storybook')).toBe(true);
    expect(isExcludedRepository('checkstyle/checkstyle')).toBe(true);
    expect(isExcludedRepository('choudharyjayesh668/checkstyle')).toBe(true);
    expect(isExcludedRepository('someone/my-fork', 'storybookjs/storybook')).toBe(true);
    expect(isExcludedRepository('someone/my-fork', 'checkstyle/checkstyle')).toBe(true);
    expect(isExcludedRepository('adobe/react-spectrum')).toBe(false);
    expect(isExcludedRepository('choudharyjayesh668/voltdex')).toBe(false);
  });

  it('handles merged Adobe #11126, self-owned repos, excluded projects, draft, closed-unmerged, private repos, and duplicate pages', () => {
    const rawItems: RawGitHubSearchItem[] = [
      // Featured merged Adobe #11126 (duplicated across two pages!)
      makeRawPr({
        number: 11126,
        title: 'fix: provide field and overlay context to custom render roots',
        html_url: 'https://github.com/adobe/react-spectrum/pull/11126',
        repository_url: 'https://api.github.com/repos/adobe/react-spectrum',
        state: 'closed',
        created_at: '2026-12-11T06:38:56Z',
        pull_request: { merged_at: '2026-12-16T22:51:36Z' },
      }),
      makeRawPr({
        number: 11126,
        title: 'fix: provide field and overlay context to custom render roots',
        html_url: 'https://github.com/adobe/react-spectrum/pull/11126',
        repository_url: 'https://api.github.com/repos/adobe/react-spectrum',
        state: 'closed',
        created_at: '2026-12-11T06:38:56Z',
        pull_request: { merged_at: null }, // duplicate page with missing merged_at
      }),
      // Draft PR (open + draft)
      makeRawPr({
        number: 11193,
        title: 'feat: support custom speech recognizers in PromptFieldVoiceButton',
        html_url: 'https://github.com/adobe/react-spectrum/pull/11193',
        repository_url: 'https://api.github.com/repos/adobe/react-spectrum',
        state: 'open',
        draft: true,
        created_at: '2026-12-23T18:55:35Z',
        pull_request: { merged_at: null },
      }),
      // Open non-draft PR
      makeRawPr({
        number: 1118,
        title: 'ci(stardust): run browser tests in CI',
        html_url: 'https://github.com/adobe/skills/pull/1118',
        repository_url: 'https://api.github.com/repos/adobe/skills',
        state: 'open',
        draft: false,
        created_at: '2026-12-26T17:13:54Z',
        pull_request: { merged_at: null },
      }),
      // Self-owned repo PR (merged)
      makeRawPr({
        number: 6,
        title: 'feat: add cross-device company logo sync',
        html_url: 'https://github.com/choudharyjayesh668/voltdex/pull/6',
        repository_url: 'https://api.github.com/repos/choudharyjayesh668/voltdex',
        state: 'closed',
        created_at: '2026-12-30T10:00:00Z',
        pull_request: { merged_at: '2026-12-30T11:00:00Z' },
      }),
      // Closed without merging
      makeRawPr({
        number: 99,
        title: 'experiment: abandoned prototype',
        html_url: 'https://github.com/choudharyjayesh668/QuickQuit/pull/99',
        repository_url: 'https://api.github.com/repos/choudharyjayesh668/QuickQuit',
        state: 'closed',
        draft: false,
        created_at: '2026-12-10T10:00:00Z',
        pull_request: { merged_at: null },
      }),
      // Excluded Storybook PR
      makeRawPr({
        number: 37744,
        title: 'Core: Resolve aliased story source',
        html_url: 'https://github.com/storybookjs/storybook/pull/37744',
        repository_url: 'https://api.github.com/repos/storybookjs/storybook',
        state: 'closed',
        created_at: '2026-11-24T10:00:00Z',
        pull_request: { merged_at: null },
      }),
      // Excluded Checkstyle fork PR
      makeRawPr({
        number: 22504,
        title: 'Fix violation comment rules',
        html_url: 'https://github.com/choudharyjayesh668/checkstyle/pull/22504',
        repository_url: 'https://api.github.com/repos/choudharyjayesh668/checkstyle',
        state: 'closed',
        draft: true,
        created_at: '2026-11-07T10:00:00Z',
        pull_request: { merged_at: null },
      }),
      // Private repo PR must never be exposed
      makeRawPr({
        number: 7,
        title: 'secret internal work',
        html_url: 'https://github.com/choudharyjayesh668/private-app/pull/7',
        repository_url: 'https://api.github.com/repos/choudharyjayesh668/private-app',
        private: true,
        created_at: '2026-12-29T10:00:00Z',
      }),
    ];

    const payload = buildPullRequestPayload(rawItems, {
      updatedAt: '2026-12-30T14:00:00Z',
      source: 'live',
      stale: false,
      complete: true,
    });

    // Exclusions and deduplication applied before totals: 5 distinct valid PRs
    expect(payload.counts).toEqual({ all: 5, merged: 2, open: 2, closed: 1 });
    expect(payload.items).toHaveLength(5);

    // Newest created first
    expect(payload.items[0].repo).toBe('choudharyjayesh668/voltdex');
    expect(payload.items[0].number).toBe(6);

    // Adobe #11126 is merged (merged takes precedence over closed) and deduplicated
    const adobe11126 = payload.items.filter(
      (pr) => pr.repo === 'adobe/react-spectrum' && pr.number === 11126
    );
    expect(adobe11126).toHaveLength(1);
    expect(adobe11126[0].status).toBe('merged');
    expect(payload.featured.merged?.number).toBe(11126);

    // Draft PR is open with draft=true
    const draftPr = payload.items.find((pr) => pr.number === 11193);
    expect(draftPr?.status).toBe('open');
    expect(draftPr?.draft).toBe(true);

    // Closed-unmerged PR is closed
    const closedPr = payload.items.find((pr) => pr.number === 99);
    expect(closedPr?.status).toBe('closed');

    // Excluded and private repos absent everywhere
    expect(payload.items.some((pr) => pr.repo.includes('storybook'))).toBe(false);
    expect(payload.items.some((pr) => pr.repo.includes('checkstyle'))).toBe(false);
    expect(payload.items.some((pr) => pr.repo.includes('private-app'))).toBe(false);
  });
});

describe('Pull request loader caching, refresh, and API failure behavior', () => {
  it('picks up a newly opened PR after cache TTL expires and retains last good data on API failure', async () => {
    let clock = Date.parse('2026-12-30T14:00:00Z');
    let callCount = 0;

    const initialPr = makeRawPr({
      number: 11126,
      title: 'fix: provide field and overlay context',
      html_url: 'https://github.com/adobe/react-spectrum/pull/11126',
      repository_url: 'https://api.github.com/repos/adobe/react-spectrum',
      created_at: '2026-12-11T06:38:56Z',
      pull_request: { merged_at: '2026-12-16T22:51:36Z' },
    });

    const newlyOpenedPr = makeRawPr({
      number: 11250,
      title: 'feat: newly opened PR after refresh',
      html_url: 'https://github.com/adobe/react-spectrum/pull/11250',
      repository_url: 'https://api.github.com/repos/adobe/react-spectrum',
      state: 'open',
      draft: false,
      created_at: '2026-12-30T14:16:00Z',
      pull_request: { merged_at: null },
    });

    const fetchFn: FetchLike = vi.fn(async () => {
      callCount += 1;
      if (callCount === 1) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ total_count: 1, items: [initialPr] }),
        };
      }
      if (callCount === 2) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ total_count: 2, items: [newlyOpenedPr, initialPr] }),
        };
      }
      return { ok: false, status: 503, json: async () => ({ message: 'Service Unavailable' }) };
    });

    const load = createPullRequestLoader({
      ttlMs: 15 * 60 * 1000,
      fetchFn,
      now: () => clock,
      fallbackSnapshot: null,
    });

    // 1. Initial live load
    const first = await load();
    expect(first.source).toBe('live');
    expect(first.counts?.all).toBe(1);

    // 2. Within 15-minute cache TTL: returns cached data without another fetch
    clock += 5 * 60 * 1000;
    const cached = await load();
    expect(cached.source).toBe('cache');
    expect(callCount).toBe(1);

    // 3. Past 15-minute cache TTL: refreshes and picks up newly opened PR
    clock += 11 * 60 * 1000;
    const refreshed = await load();
    expect(refreshed.source).toBe('live');
    expect(refreshed.counts).toEqual({ all: 2, merged: 1, open: 1, closed: 0 });
    expect(refreshed.items[0].number).toBe(11250);
    const lastGoodTimestamp = refreshed.updatedAt;

    // 4. Next refresh fails: retains last good data with its actual update date
    clock += 16 * 60 * 1000;
    const onFailure = await load();
    expect(onFailure.source).toBe('cache');
    expect(onFailure.stale).toBe(true);
    expect(onFailure.updatedAt).toBe(lastGoodTimestamp);
    expect(onFailure.counts?.all).toBe(2);
  });

  it('never turns an API failure with no fallback data into zero contributions', async () => {
    const fetchFn: FetchLike = vi.fn(async () => ({
      ok: false,
      status: 403,
      json: async () => ({ message: 'Rate limited' }),
    }));

    const load = createPullRequestLoader({
      fetchFn,
      fallbackSnapshot: null,
    });

    const result = await load();
    expect(result.source).toBe('unavailable');
    expect(result.complete).toBe(false);
    expect(result.counts).toBeNull();
    expect(result.items).toHaveLength(0);
  });
});
