import GithubCalendarWrapper from '@/components/shared/GithubCalendarWrapper'
import LeetCodeStats from '@/components/sections/LeetCodeStats'
import { GithubPullRequestStats } from '@/components/sections/GithubCardExtras'
import { SITE } from '@/lib/portfolioData'

export default function GithubContributions() {
  return (
    <section
      id="coding-activity"
      aria-labelledby="coding-activity-heading"
      className="section-pad scroll-mt-[68px] border-b border-[var(--divider)] bg-[var(--page)]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <h2 id="coding-activity-heading" className="section-heading">
          Coding activity
        </h2>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <article
            aria-labelledby="github-card-heading"
            className="editorial-card flex min-w-0 flex-col justify-between p-5 md:p-6"
          >
            <div>
              <div className="mb-4 flex items-baseline justify-between gap-2">
                <h3 id="github-card-heading" className="font-heading text-[26px] font-semibold text-[var(--ink)]">
                  GitHub
                </h3>
                <a
                  href={SITE.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-[12px] text-[var(--link)] hover:underline"
                >
                  @{SITE.githubUsername} ↗
                </a>
              </div>
              <GithubPullRequestStats />
            </div>
            <div className="mt-4 flex w-full items-end">
              <GithubCalendarWrapper username={SITE.githubUsername} />
            </div>
          </article>

          <article
            aria-labelledby="leetcode-card-heading"
            className="editorial-card flex min-w-0 flex-col justify-between p-5 md:p-6"
          >
            <div className="mb-4 flex items-baseline justify-between gap-2">
              <h3 id="leetcode-card-heading" className="font-heading text-[26px] font-semibold text-[var(--ink)]">
                LeetCode
              </h3>
              <a
                href={SITE.links.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[12px] text-[var(--link)] hover:underline"
              >
                {SITE.leetcodeUsername} ↗
              </a>
            </div>
            <LeetCodeStats />
          </article>
        </div>
      </div>
    </section>
  )
}
