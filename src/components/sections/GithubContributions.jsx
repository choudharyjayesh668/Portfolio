import GithubCalendarWrapper from '@/components/shared/GithubCalendarWrapper'
import LeetCodeStats from '@/components/sections/LeetCodeStats'
import { GithubPullRequestStats } from '@/components/sections/GithubCardExtras'
import { SITE } from '@/lib/portfolioData'

export default function GithubContributions() {
  return (
    <section
      id="coding-activity"
      aria-labelledby="coding-activity-heading"
      className="scroll-mt-20 border-b border-[var(--theme-border)] bg-[var(--theme-background)] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--secondary)]">
              <span aria-hidden="true" className="section-rule" />
              <span>Activity</span>
            </p>
            <h2
              id="coding-activity-heading"
              className="mt-2 font-heading text-[clamp(2rem,4vw,3rem)] font-semibold leading-[1.08] tracking-tight text-[var(--theme-text)]"
            >
              Coding activity
            </h2>
          </div>
          <p className="text-sm text-[var(--theme-muted)]">
            Live stats from GitHub and LeetCode, with dated snapshots when APIs fail.
          </p>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          <article
            aria-labelledby="github-card-heading"
            className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-5 md:p-6"
          >
            <div>
              <h3
                id="github-card-heading"
                className="mb-4 font-heading text-2xl font-semibold text-[var(--theme-text)]"
              >
                GitHub
              </h3>
              <GithubPullRequestStats />
              <div className="flex w-full justify-start overflow-x-auto py-1">
                <GithubCalendarWrapper username={SITE.githubUsername} />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--theme-border)] pt-3 font-mono text-[11px] text-[var(--theme-muted)]">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--theme-accent-fill)]" />
                github.com/{SITE.githubUsername}
              </span>
              <a
                href={SITE.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--theme-accent)] hover:underline"
              >
                View profile ↗
              </a>
            </div>
          </article>

          <article
            aria-labelledby="leetcode-card-heading"
            className="flex min-w-0 flex-col rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-card)] p-5 md:p-6"
          >
            <h3
              id="leetcode-card-heading"
              className="mb-4 font-heading text-2xl font-semibold text-[var(--theme-text)]"
            >
              LeetCode
            </h3>
            <LeetCodeStats />
          </article>
        </div>
      </div>
    </section>
  )
}
