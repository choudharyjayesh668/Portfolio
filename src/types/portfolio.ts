export interface ExternalLink {
  label: string;
  href: string;
  kind?: 'primary' | 'secondary' | 'internal';
}

export interface ProjectItem {
  id: string;
  name: string;
  category: string;
  featured?: 'voltdex' | 'quickquit';
  whoItHelps: string;
  headline: string;
  summary: string;
  engineeringDecision: string;
  details: string[];
  stack: string[];
  links: ExternalLink[];
  note?: string;
}

export type PullRequestStatus = 'merged' | 'open' | 'closed';

export interface PullRequestItem {
  repo: string;
  number: number;
  title: string;
  url: string;
  createdAt: string;
  mergedAt: string | null;
  status: PullRequestStatus;
  draft: boolean;
}

export interface PullRequestCounts {
  all: number;
  merged: number;
  open: number;
  closed: number;
}

export interface PullRequestPayload {
  updatedAt: string | null;
  source: 'live' | 'cache' | 'snapshot' | 'unavailable';
  stale: boolean;
  complete: boolean;
  counts: PullRequestCounts | null;
  items: PullRequestItem[];
  featured: {
    merged: PullRequestItem | null;
    related: PullRequestItem[];
  };
  errorMessage?: string;
}

export interface HeatmapDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubActivityData {
  available: boolean;
  username: string;
  profileUrl: string;
  startDate: string;
  endDate: string;
  totalContributions: number;
  activeDays: number;
  days: HeatmapDay[];
}

export interface LeetCodeActivityData {
  available: boolean;
  username: string;
  profileUrl: string;
  startDate: string;
  endDate: string;
  totalSubmissionsInWindow: number;
  activeDays: number;
  solved: {
    total: number;
    easy: number;
    medium: number;
    hard: number;
  };
  days: HeatmapDay[];
}

export interface CodingActivityPayload {
  updatedAt: string | null;
  source: 'live' | 'cache' | 'snapshot' | 'unavailable';
  github: GitHubActivityData;
  leetcode: LeetCodeActivityData;
}

export interface HackathonEntry {
  id: string;
  title: string;
  placement: string;
  role: string;
  description: string;
  teamPrs?: Array<{
    label: string;
    href: string;
    status: string;
  }>;
  note?: string;
  links: ExternalLink[];
}

export interface ExperienceEntry {
  role: string;
  organization: string;
  period: string;
  summary: string;
}

export interface EducationEntry {
  degree: string;
  institution: string;
  period: string;
  status: string;
}
