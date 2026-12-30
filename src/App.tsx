import { useCallback, useEffect, useRef, useState } from 'react';
import { OpeningPanel } from './components/OpeningPanel';
import { OpenSourceCombinedPanel } from './components/OpenSourceCombinedPanel';
import { ProjectPosterPanels } from './components/PosterPanels';
import {
  ActivityPanel,
  BackgroundPanel,
  type ActivitySource,
} from './components/BackgroundAndActivityPanels';
import { ContactFooterPanel } from './components/ContactFooterPanel';
import {
  BackgroundDetailView,
  ProjectDetailView,
  PullRequestsDetailView,
  type PrFilter,
} from './components/DetailView';
import { SKIP_LINKS } from './data/portfolioContent';
import { PR_SNAPSHOT_DATE, PR_SNAPSHOT_ITEMS } from './data/prsSnapshot';
import { ACTIVITY_SNAPSHOT } from './data/activitySnapshot';
import type {
  CodingActivityPayload,
  PullRequestItem,
  PullRequestPayload,
} from './types/portfolio';

function buildInitialPrPayload(): PullRequestPayload {
  const counts = { all: PR_SNAPSHOT_ITEMS.length, merged: 0, open: 0, closed: 0 };
  for (const pr of PR_SNAPSHOT_ITEMS) counts[pr.status] += 1;
  const find = (repo: string, num: number) =>
    PR_SNAPSHOT_ITEMS.find((p) => p.repo.toLowerCase() === repo.toLowerCase() && p.number === num) ??
    null;

  return {
    updatedAt: PR_SNAPSHOT_DATE,
    source: 'snapshot',
    stale: false,
    complete: true,
    counts,
    items: PR_SNAPSHOT_ITEMS,
    featured: {
      merged: find('adobe/react-spectrum', 11126),
      related: [find('adobe/react-spectrum', 11193), find('adobe/skills', 1118)].filter(
        (p): p is PullRequestItem => p !== null
      ),
    },
  };
}

function readCurrentRoute(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname || '/';
}

function readInitialPrFilter(): PrFilter {
  if (typeof window === 'undefined') return 'merged';
  const param = new URLSearchParams(window.location.search).get('status');
  if (param === 'all' || param === 'merged' || param === 'open' || param === 'closed') {
    return param;
  }
  return 'merged';
}

export interface AppProps {
  initialPrData?: PullRequestPayload;
  initialActivityData?: CodingActivityPayload;
}

export function App({ initialPrData, initialActivityData }: AppProps = {}) {
  const [route, setRoute] = useState<string>(readCurrentRoute);
  const [prPayload, setPrPayload] = useState<PullRequestPayload>(
    () => initialPrData ?? buildInitialPrPayload()
  );
  const [activityPayload, setActivityPayload] = useState<CodingActivityPayload>(
    () => initialActivityData ?? ACTIVITY_SNAPSHOT
  );
  const [prFilter, setPrFilter] = useState<PrFilter>(readInitialPrFilter);
  const [activitySource, setActivitySource] = useState<ActivitySource>('github');

  const savedScrollY = useRef<number>(0);
  const savedTriggerId = useRef<string | null>(null);
  const savedTriggerEl = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initialPrData && initialActivityData) return;
    let active = true;
    const controller = new AbortController();

    if (!initialPrData) {
      fetch('/api/prs', { signal: controller.signal })
        .then((r) => (r.ok ? (r.json() as Promise<PullRequestPayload>) : Promise.reject()))
        .then((data) => {
          if (active && (data.complete || data.items.length > 0)) setPrPayload(data);
        })
        .catch(() => {});
    }

    if (!initialActivityData) {
      fetch('/api/activity', { signal: controller.signal })
        .then((r) => (r.ok ? (r.json() as Promise<CodingActivityPayload>) : Promise.reject()))
        .then((data) => {
          if (active && (data.github.available || data.leetcode.available)) {
            setActivityPayload(data);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
      controller.abort();
    };
  }, [initialPrData, initialActivityData]);

  const restoreHomePosition = useCallback(() => {
    const y = savedScrollY.current;
    const triggerEl = savedTriggerEl.current;
    const triggerId = savedTriggerId.current;
    requestAnimationFrame(() => {
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      if (triggerEl && triggerEl.isConnected) {
        triggerEl.focus({ preventScroll: true });
      } else if (triggerId) {
        document.getElementById(triggerId)?.focus({ preventScroll: true });
      }
    });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = readCurrentRoute();
      setRoute(next);
      if (next === '/') {
        restoreHomePosition();
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [restoreHomePosition]);

  const navigateTo = useCallback((target: string, triggerEl?: HTMLElement | null) => {
    if (readCurrentRoute() === '/') {
      savedScrollY.current = window.scrollY;
      savedTriggerEl.current = triggerEl ?? null;
      savedTriggerId.current = triggerEl?.id || null;
    }
    const [pathPart, searchPart] = target.split('?');
    if (searchPart) {
      const status = new URLSearchParams(searchPart).get('status');
      if (status === 'all' || status === 'merged' || status === 'open' || status === 'closed') {
        setPrFilter(status);
      }
    }
    window.history.pushState({ fromHome: true }, '', target);
    setRoute(pathPart || '/');
  }, []);

  const returnHome = useCallback(() => {
    if (window.history.state?.fromHome) {
      window.history.back();
      return;
    }
    window.history.pushState({}, '', '/');
    setRoute('/');
    restoreHomePosition();
  }, [restoreHomePosition]);

  const handlePrFilterChange = useCallback((next: PrFilter) => {
    setPrFilter(next);
    if (window.location.pathname === '/prs') {
      window.history.replaceState(window.history.state, '', `/prs?status=${next}`);
    }
  }, []);

  if (route.startsWith('/project/')) {
    const projectId = route.replace('/project/', '').replace(/\/+$/, '');
    return <ProjectDetailView projectId={projectId} onBack={returnHome} />;
  }

  if (route === '/prs' || route === '/open-source') {
    return (
      <PullRequestsDetailView
        payload={prPayload}
        filter={prFilter}
        onFilterChange={handlePrFilterChange}
        onBack={returnHome}
        heading={route === '/open-source' ? 'Adobe React Spectrum & Open source' : 'Pull requests'}
      />
    );
  }

  if (route === '/background') {
    return <BackgroundDetailView onBack={returnHome} onNavigate={(r) => navigateTo(r)} />;
  }

  return (
    <>
      <nav className="skip-nav" aria-label="Skip to section">
        {SKIP_LINKS.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>

      <main id="main-content">
        <OpeningPanel />
        <OpenSourceCombinedPanel payload={prPayload} onOpenDetail={navigateTo} />
        <ActivityPanel
          activity={activityPayload}
          source={activitySource}
          onSelectSource={setActivitySource}
        />
        <ProjectPosterPanels onNavigate={navigateTo} />
        <BackgroundPanel onOpenBackground={(el) => navigateTo('/background', el)} />
      </main>

      <ContactFooterPanel />
    </>
  );
}

export default App;
