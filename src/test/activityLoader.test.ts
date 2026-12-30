import { describe, expect, it } from 'vitest';
import { buildLeetCodeActivity, parseGitHubContributionsHtml } from '../../server/activityLoader';

describe('Coding activity parsers', () => {
  it('parses public GitHub contribution calendar cells and tooltips regardless of attribute order', () => {
    const html = `
      <h2 id="js-contribution-activity-description">14 contributions in the last year</h2>
      <table>
        <td data-date="2026-12-29" id="contribution-day-component-0-1" data-level="2" class="ContributionCalendar-day"></td>
        <tool-tip for="contribution-day-component-0-1">5 contributions on December 29th.</tool-tip>
        <td id="contribution-day-component-0-0" class="ContributionCalendar-day" data-level="0" data-date="2026-12-28"></td>
        <tool-tip for="contribution-day-component-0-0">No contributions on December 28th.</tool-tip>
        <td data-level="4" data-date="2026-12-30" id="contribution-day-component-0-2" class="ContributionCalendar-day"></td>
        <tool-tip for="contribution-day-component-0-2">9 contributions on December 30th.</tool-tip>
      </table>
    `;

    const parsed = parseGitHubContributionsHtml(html, 'choudharyjayesh668');
    expect(parsed).not.toBeNull();
    expect(parsed?.totalContributions).toBe(14);
    expect(parsed?.activeDays).toBe(2);
    expect(parsed?.startDate).toBe('2026-12-28');
    expect(parsed?.endDate).toBe('2026-12-30');
    expect(parsed?.days.map((d) => d.count)).toEqual([0, 5, 9]);
  });

  it('aligns LeetCode submissions to the GitHub date window while keeping solved stats distinct', () => {
    const dec28 = Math.floor(Date.parse('2026-12-28T00:00:00Z') / 1000);
    const dec30 = Math.floor(Date.parse('2026-12-30T00:00:00Z') / 1000);

    const parsed = buildLeetCodeActivity(
      {
        data: {
          matchedUser: {
            username: 'Jayeshchoudhary9503',
            userCalendar: {
              submissionCalendar: JSON.stringify({ [dec28]: 2, [dec30]: 4 }),
            },
            submitStatsGlobal: {
              acSubmissionNum: [
                { difficulty: 'All', count: 34, submissions: 40 },
                { difficulty: 'Easy', count: 23, submissions: 29 },
                { difficulty: 'Medium', count: 10, submissions: 10 },
                { difficulty: 'Hard', count: 1, submissions: 1 },
              ],
            },
          },
        },
      },
      ['2026-12-28', '2026-12-29', '2026-12-30']
    );

    expect(parsed).not.toBeNull();
    expect(parsed?.totalSubmissionsInWindow).toBe(6);
    expect(parsed?.activeDays).toBe(2);
    expect(parsed?.solved).toEqual({ total: 34, easy: 23, medium: 10, hard: 1 });
    expect(parsed?.days.map((d) => d.count)).toEqual([2, 0, 4]);
  });
});
