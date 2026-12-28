import {
  Bug,
  GitMerge,
  GitPullRequest,
  GitPullRequestDraft,
  Lightbulb,
  XCircle,
} from 'lucide-react'

const STATUS_META = {
  Merged: {
    Icon: GitMerge,
    style: {
      backgroundColor: 'var(--theme-status-merged-bg)',
      color: 'var(--theme-status-merged-fg)',
      borderColor: 'var(--theme-status-merged-border)',
    },
  },
  Open: {
    Icon: GitPullRequest,
    style: {
      backgroundColor: 'var(--theme-status-open-bg)',
      color: 'var(--theme-status-open-fg)',
      borderColor: 'var(--theme-status-open-border)',
    },
  },
  Draft: {
    Icon: GitPullRequestDraft,
    style: {
      backgroundColor: 'var(--theme-status-muted-bg)',
      color: 'var(--theme-status-muted-fg)',
      borderColor: 'var(--theme-status-muted-border)',
    },
  },
  'Closed without merge': {
    Icon: XCircle,
    style: {
      backgroundColor: 'var(--theme-status-muted-bg)',
      color: 'var(--theme-status-muted-fg)',
      borderColor: 'var(--theme-status-muted-border)',
    },
  },
  Reproduction: {
    Icon: Bug,
    style: {
      backgroundColor: 'var(--theme-status-muted-bg)',
      color: 'var(--theme-status-muted-fg)',
      borderColor: 'var(--theme-status-muted-border)',
    },
  },
  'Proposal only': {
    Icon: Lightbulb,
    style: {
      backgroundColor: 'var(--theme-status-muted-bg)',
      color: 'var(--theme-status-muted-fg)',
      borderColor: 'var(--theme-status-muted-border)',
    },
  },
}

export default function StatusBadge({ status }) {
  const { Icon, style } = STATUS_META[status] || STATUS_META.Draft
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wide"
      style={style}
    >
      <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />
      <span>{status}</span>
    </span>
  )
}
