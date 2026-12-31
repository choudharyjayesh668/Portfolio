import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '../App';
import { ContactFooterPanel } from '../components/ContactFooterPanel';
import { PR_SNAPSHOT_ITEMS } from '../data/prsSnapshot';

describe('Portfolio v2 — reordered homepage, combined Open source, and detail views', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('renders updated opening H1, combined Open source + 22 PRs first, Activity next, then QuickQuit, J-Drive, VoltDex, ZEROHOUR, Monsoon Twin', () => {
    const { container } = render(<App />);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toHaveAttribute(
      'aria-label',
      'I build the tools I wish I had and improve the ones I use.'
    );
    expect(screen.getByRole('link', { name: /Explore Jayesh’s work/i })).toHaveAttribute(
      'href',
      '#open-source'
    );

    // Verify exact DOM section order: opening -> open-source -> activity -> 5 projects -> background
    const sectionIds = [...container.querySelectorAll('main > section')].map((s) => s.id);
    expect(sectionIds).toEqual([
      'opening',
      'open-source',
      'activity',
      'work',
      'project-panel-j-drive',
      'project-panel-voltdex',
      'project-panel-zerohour',
      'project-panel-monsoon-twin',
      'background',
    ]);

    expect(screen.queryByText('SpeakFree')).not.toBeInTheDocument();
    expect(screen.queryByText('JiluDB')).not.toBeInTheDocument();
    expect(
      screen.getByText(/full-stack development intern at/i)
    ).toBeInTheDocument();

    // Verify exact project poster order
    const posterTitles = [...container.querySelectorAll('#work h2, [id^="project-panel-"] h2')].map(
      (h) => h.textContent
    );
    expect(posterTitles).toEqual(['QuickQuit', 'J-Drive', 'VoltDex', 'ZEROHOUR', 'Monsoon Twin']);

    // Combined Open source section has full Adobe React Spectrum title + exact merged PR count + 22 interactive squares
    const mergedSnapshotPrs = PR_SNAPSHOT_ITEMS.filter((pr) => pr.status === 'merged');
    const expectedMerged = mergedSnapshotPrs.length;
    const expectedRepos = new Set(mergedSnapshotPrs.map((pr) => pr.repo.toLowerCase())).size;
    const osSection = container.querySelector('#open-source') as HTMLElement;
    expect(within(osSection).getByRole('heading', { name: /Adobe React Spectrum/i })).toBeInTheDocument();
    expect(osSection.querySelector('.os-merged-stat')).toHaveTextContent(
      `${expectedMerged} merged pull requests total across ${expectedRepos} repositories`
    );
    const gridCells = within(osSection).getAllByRole('gridcell');
    expect(gridCells).toHaveLength(expectedMerged);

    fireEvent.click(gridCells[0]);
    expect(within(osSection).getByText(/choudharyjayesh668\/voltdex #6/i)).toBeInTheDocument();

    // Activity panel defaults to GitHub and switches cleanly to LeetCode
    expect(screen.getByRole('link', { name: /See my GitHub/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'LeetCode' }));
    expect(screen.getByRole('link', { name: /See my LeetCode/i })).toBeInTheDocument();
    expect(screen.getByText(/34 solved all-time/i)).toBeInTheDocument();
  });

  it('navigates to J-Drive detail view from How it works and renders architecture diagram, flows, cursor pagination, and MongoDB schema', () => {
    render(<App />);
    const jdPanel = document.getElementById('project-panel-j-drive') as HTMLElement;
    fireEvent.click(within(jdPanel).getByRole('link', { name: /How it works/i }));

    expect(screen.getByRole('heading', { level: 1, name: 'J-Drive' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'System architecture' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'How multi-file upload works' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Cursor-based pagination' })).toBeInTheDocument();
    expect(screen.getAllByText(/telegramFileId/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Back to portfolio/i }));
  });

  it('navigates to VoltDex detail view with voltdex.vercel.app link, architecture diagram, 6 amp -> 6a example and Room schema', () => {
    render(<App />);
    const vdPanel = document.getElementById('project-panel-voltdex') as HTMLElement;
    fireEvent.click(within(vdPanel).getByRole('link', { name: /How it works/i }));

    expect(screen.getByRole('heading', { level: 1, name: 'VoltDex' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Website' })).toHaveAttribute(
      'href',
      'https://voltdex.vercel.app/'
    );
    expect(screen.getByRole('heading', { level: 2, name: 'System architecture' })).toBeInTheDocument();
    expect(screen.getAllByText('6 amp').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('ProductFtsEntity')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to portfolio/i }));
  });

  it('renders architecture diagrams for ZEROHOUR and Monsoon Twin detail views', () => {
    window.history.replaceState({}, '', '/project/zerohour');
    const { unmount } = render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'ZEROHOUR' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'System architecture' })).toBeInTheDocument();
    unmount();

    window.history.replaceState({}, '', '/project/monsoon-twin');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Monsoon Twin' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'System architecture' })).toBeInTheDocument();
  });

  it('opens Pull requests detail view with Merged selected from the combined Open source panel', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /View pull requests/i }));

    const mergedTab = screen.getByRole('button', { name: /Merged \(/i });
    expect(mergedTab).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('listitem')).toHaveLength(5);

    fireEvent.click(screen.getByRole('button', { name: /Show more/i }));
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(5);

    fireEvent.click(screen.getByRole('button', { name: /Open \(/i }));
    const prList = screen.getByRole('list', { name: /Authored pull requests list/i });
    expect(within(prList).getByText(/adobe\/react-spectrum #11193/i)).toBeInTheDocument();
  });

  it('opens Background detail view with Experience, Education, Hackathons, and Résumé', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /View background/i }));

    expect(screen.getByRole('heading', { name: 'Experience', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Education', level: 2 })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Hackathons and community', level: 2 })
    ).toBeInTheDocument();
  });

  it('renders static isometric JC SVG fallback when WebGL/motion is off and handles Copy email', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('nope'));
    Object.assign(navigator, { clipboard: { writeText } });

    render(<ContactFooterPanel />);

    expect(screen.getByRole('img', { name: /JC isometric cube monogram/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /choudharyjayesh@muse\.ai/i })).toHaveAttribute(
      'href',
      'mailto:choudharyjayesh@muse.ai'
    );

    const copyBtn = screen.getByRole('button', { name: /Copy email/i });
    fireEvent.click(copyBtn);
    await waitFor(() => {
      expect(screen.getByText(/Copied choudharyjayesh@muse\.ai/i)).toBeInTheDocument();
    });

    fireEvent.click(copyBtn);
    await waitFor(() => {
      expect(screen.getByText(/Could not copy automatically/i)).toBeInTheDocument();
    });
  });
});
