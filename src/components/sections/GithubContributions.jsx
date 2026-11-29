import GithubCalendarWrapper from '@/components/shared/GithubCalendarWrapper'
import LeetCodeStats from '@/components/sections/LeetCodeStats'
import { GithubPullRequestStats, OpenSourceContributions } from '@/components/sections/GithubCardExtras'

export default function GithubContributions() {
  return (
    <section id="coding-activity" aria-labelledby="coding-activity-heading" className="scroll-mt-24 bg-[var(--theme-surface)] px-6 py-8 md:px-12 md:py-10">
      <div className="github-calendar mx-auto w-full max-w-[1600px]">
        <div className="mb-5 text-center">
          <span className="mb-2 block font-['var(--font-dm-mono)'] text-xs uppercase tracking-widest text-[var(--theme-accent)]">
            [ Open Source & Code Activity ]
          </span>
          <h2 id="coding-activity-heading" className="mb-2 font-['var(--font-cormorant)'] text-3xl font-bold text-[var(--theme-text)] md:text-4xl">
            Coding Activity
          </h2>
          <p className="mx-auto max-w-xl font-['var(--font-inter)'] text-sm text-[var(--theme-muted)]">
            Recent problem-solving and contributions across GitHub and LeetCode.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
          <article aria-labelledby="github-card-heading" className="flex min-w-0 self-start flex-col rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-background)] p-3 sm:p-4 md:p-5">
            <h3 id="github-card-heading" className="mb-2 text-center font-['var(--font-cormorant)'] text-2xl font-semibold text-[var(--theme-text)]">GitHub Contributions</h3>
            <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-4">
              <OpenSourceContributions />
              <GithubPullRequestStats />
            </div>
            <div className="flex w-full justify-start overflow-x-auto py-1 sm:justify-center">
              <GithubCalendarWrapper username="choudharyjayesh668" />
            </div>
            <div className="mt-3 flex w-full flex-col items-center justify-between gap-3 border-t border-[var(--theme-border)] pt-3 font-['var(--font-dm-mono)'] text-xs text-[var(--theme-muted)] sm:flex-row">
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#CBA35C]" />
                github.com/choudharyjayesh668
              </span>
              <a href="https://github.com/choudharyjayesh668" target="_blank" rel="noopener noreferrer" className="text-[var(--theme-accent)] hover:underline">
                View GitHub Profile →
              </a>
            </div>
          </article>

          <article aria-labelledby="leetcode-card-heading" className="flex min-w-0 flex-col rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-background)] p-3 sm:p-4 md:p-5">
            <h3 id="leetcode-card-heading" className="mb-2 text-center font-['var(--font-cormorant)'] text-2xl font-semibold text-[var(--theme-text)]">LeetCode Stats</h3>
            <div className="flex w-full flex-1 flex-col">
              <LeetCodeStats />
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
