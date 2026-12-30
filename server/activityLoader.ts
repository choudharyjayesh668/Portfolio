import type {
  CodingActivityPayload,
  GitHubActivityData,
  HeatmapDay,
  LeetCodeActivityData,
} from '../src/types/portfolio.js';
import { ACTIVITY_SNAPSHOT } from '../src/data/activitySnapshot.js';

export const ACTIVITY_CACHE_TTL_MS = 15 * 60 * 1000;

export function parseGitHubContributionsHtml(
  html: string,
  username = 'choudharyjayesh668'
): GitHubActivityData | null {
  const tipMap = new Map<string, string>();
  const tipRegex =
    /<tool-tip[^>]*for="(contribution-day-component-[^"]+)"[^>]*>([^<]+)<\/tool-tip>/g;
  for (const match of html.matchAll(tipRegex)) {
    tipMap.set(match[1], match[2].trim());
  }

  const days: HeatmapDay[] = [];
  const cellRegex = /<td\b[^>]*ContributionCalendar-day[^>]*>/g;
  for (const match of html.matchAll(cellRegex)) {
    const tag = match[0];
    const dateMatch = tag.match(/data-date="(\d{4}-\d{2}-\d{2})"/);
    const idMatch = tag.match(/id="(contribution-day-component-[^"]+)"/);
    const levelMatch = tag.match(/data-level="([0-4])"/);
    if (!dateMatch || !levelMatch) continue;
    const tip = idMatch ? tipMap.get(idMatch[1]) ?? '' : '';
    const countMatch = tip.match(/^(\d+)\s+contribution/);
    const count = countMatch ? Number(countMatch[1]) : 0;
    days.push({
      date: dateMatch[1],
      count,
      level: Number(levelMatch[1]) as 0 | 1 | 2 | 3 | 4,
    });
  }

  if (days.length === 0) return null;
  days.sort((a, b) => a.date.localeCompare(b.date));

  const headingMatch = html.match(
    /<h2[^>]*id="js-contribution-activity-description"[^>]*>([\s\S]*?)<\/h2>/
  );
  const headingTotal = headingMatch
    ? Number(headingMatch[1].replace(/,/g, '').match(/(\d+)/)?.[1] ?? NaN)
    : NaN;
  const summed = days.reduce((sum, d) => sum + d.count, 0);
  const totalContributions = Number.isFinite(headingTotal) ? headingTotal : summed;

  return {
    available: true,
    username,
    profileUrl: `https://github.com/${username}`,
    startDate: days[0].date,
    endDate: days[days.length - 1].date,
    totalContributions,
    activeDays: days.filter((d) => d.count > 0).length,
    days,
  };
}

interface LeetCodeGraphQlResponse {
  data?: {
    matchedUser?: {
      username: string;
      userCalendar?: {
        submissionCalendar?: string;
      };
      submitStatsGlobal?: {
        acSubmissionNum?: Array<{
          difficulty: string;
          count: number;
          submissions: number;
        }>;
      };
    };
  };
}

export function buildLeetCodeActivity(
  response: LeetCodeGraphQlResponse,
  alignedDates: string[],
  username = 'Jayeshchoudhary9503'
): LeetCodeActivityData | null {
  const user = response.data?.matchedUser;
  if (!user?.userCalendar?.submissionCalendar) return null;

  let calendarRecord: Record<string, number>;
  try {
    calendarRecord = JSON.parse(user.userCalendar.submissionCalendar) as Record<string, number>;
  } catch {
    return null;
  }

  const byDate = new Map<string, number>();
  for (const [epochSeconds, count] of Object.entries(calendarRecord)) {
    const ms = Number(epochSeconds) * 1000;
    if (!Number.isFinite(ms)) continue;
    const iso = new Date(ms).toISOString().slice(0, 10);
    byDate.set(iso, (byDate.get(iso) ?? 0) + Number(count));
  }

  const dates = alignedDates.length > 0 ? alignedDates : [...byDate.keys()].sort();
  if (dates.length === 0) return null;

  const days: HeatmapDay[] = dates.map((date) => {
    const count = byDate.get(date) ?? 0;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count === 3 ? 3 : 4;
    return { date, count, level };
  });

  const acList = user.submitStatsGlobal?.acSubmissionNum ?? [];
  const getCount = (diff: string) => acList.find((row) => row.difficulty === diff)?.count ?? 0;

  return {
    available: true,
    username,
    profileUrl: `https://leetcode.com/u/${username}/`,
    startDate: days[0].date,
    endDate: days[days.length - 1].date,
    totalSubmissionsInWindow: days.reduce((sum, d) => sum + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
    solved: {
      total: getCount('All'),
      easy: getCount('Easy'),
      medium: getCount('Medium'),
      hard: getCount('Hard'),
    },
    days,
  };
}

export function createActivityLoader(ttlMs = ACTIVITY_CACHE_TTL_MS) {
  let cached: CodingActivityPayload | null = null;
  let cachedAt = 0;

  return async function loadCodingActivity(forceRefresh = false): Promise<CodingActivityPayload> {
    const now = Date.now();
    if (!forceRefresh && cached && now - cachedAt < ttlMs) {
      return { ...cached, source: 'cache' };
    }

    const fallback = cached ?? ACTIVITY_SNAPSHOT;
    let githubData: GitHubActivityData = fallback.github;
    let leetcodeData: LeetCodeActivityData = fallback.leetcode;
    let anyLive = false;

    try {
      const ghRes = await fetch('https://github.com/users/choudharyjayesh668/contributions', {
        headers: { 'User-Agent': 'jayesh-choudhary-portfolio' },
      });
      if (ghRes.ok) {
        const parsed = parseGitHubContributionsHtml(await ghRes.text());
        if (parsed) {
          githubData = parsed;
          anyLive = true;
        }
      }
    } catch {
      // Keep verified snapshot or last good cache.
    }

    try {
      const lcRes = await fetch('https://leetcode.com/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Referer: 'https://leetcode.com/u/Jayeshchoudhary9503/',
          'User-Agent': 'jayesh-choudhary-portfolio',
        },
        body: JSON.stringify({
          query: `query userProfile($username: String!) {
            matchedUser(username: $username) {
              username
              userCalendar { submissionCalendar }
              submitStatsGlobal { acSubmissionNum { difficulty count submissions } }
            }
          }`,
          variables: { username: 'Jayeshchoudhary9503' },
        }),
      });
      if (lcRes.ok) {
        const json = (await lcRes.json()) as LeetCodeGraphQlResponse;
        const alignedDates = githubData.days.map((d) => d.date);
        const parsed = buildLeetCodeActivity(json, alignedDates);
        if (parsed) {
          leetcodeData = parsed;
          anyLive = true;
        }
      }
    } catch {
      // Keep verified snapshot or last good cache.
    }

    const payload: CodingActivityPayload = {
      updatedAt: anyLive ? new Date(now).toISOString() : fallback.updatedAt,
      source: anyLive ? 'live' : cached ? 'cache' : 'snapshot',
      github: githubData,
      leetcode: leetcodeData,
    };

    if (anyLive) {
      cached = payload;
      cachedAt = now;
    }

    return payload;
  };
}

export const loadDefaultCodingActivity = createActivityLoader();
