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
      backgroundColor: 'var(--status-merged-bg)',
      color: 'var(--status-merged-fg)',
      borderColor: 'var(--status-merged-border)',
    },
  },
  Open: {
    Icon: GitPullRequest,
    style: {
      backgroundColor: 'var(--status-open-bg)',
      color: 'var(--status-open-fg)',
      borderColor: 'var(--status-open-border)',
    },
  },
  Draft: {
    Icon: GitPullRequestDraft,
    style: {
      backgroundColor: 'var(--status-draft-bg)',
      color: 'var(--status-draft-fg)',
      borderColor: 'var(--status-draft-border)',
    },
  },
  Closed: {
    Icon: XCircle,
    label: 'Closed',
    style: {
      backgroundColor: 'var(--status-closed-bg)',
      color: 'var(--status-closed-fg)',
      borderColor: 'var(--status-closed-border)',
    },
  },
  'Closed without merge': {
    Icon: XCircle,
    label: 'Closed',
    style: {
      backgroundColor: 'var(--status-closed-bg)',
      color: 'var(--status-closed-fg)',
      borderColor: 'var(--status-closed-border)',
    },
  },
  Reproduction: {
    Icon: Bug,
    style: {
      backgroundColor: 'var(--status-repro-bg)',
      color: 'var(--status-repro-fg)',
      borderColor: 'var(--status-repro-border)',
    },
  },
  'Proposal only': {
    Icon: Lightbulb,
    label: 'Proposal',
    style: {
      backgroundColor: 'var(--status-repro-bg)',
      color: 'var(--status-repro-fg)',
      borderColor: 'var(--status-repro-border)',
    },
  },
}

export default function StatusBadge({ status }) {
  const { Icon, style, label } = STATUS_META[status] || STATUS_META.Draft
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[6px] border px-2 py-0.5 font-mono text-[12px] font-medium leading-5"
      style={style}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      <span>{label || status}</span>
    </span>
  )
}
