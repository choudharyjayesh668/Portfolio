import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react';
import { HERO_PROJECTS, type PosterProject } from '../data/portfolioContent';
import { attachScrollTimelineFallback } from '../utils/scrollTimeline';

export interface NavigationHandler {
  onNavigate: (route: string, triggerEl?: HTMLElement | null) => void;
}

function useRevealOnIntersect() {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      el.dataset.revealed = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.dataset.revealed = 'true';
            observer.disconnect();
          }
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return ref;
}

function ProjectPoster({
  project,
  isFirst,
  onNavigate,
  registerPoster,
}: {
  project: PosterProject;
  isFirst: boolean;
  onNavigate: NavigationHandler['onNavigate'];
  registerPoster: (el: HTMLElement | null) => void;
}) {
  const revealRef = useRevealOnIntersect();
  const detailRoute = `/project/${project.id}`;

  const baseTheme =
    project.posterTheme === 'black'
      ? 'panel panel-black poster-panel'
      : project.posterTheme === 'vermilion-wipe'
        ? 'panel panel-wipe poster-panel'
        : 'panel panel-white poster-panel';

  const panelClass =
    project.revealStyle === 'slide' ? `${baseTheme} poster-slide-panel` : baseTheme;

  const primaryClass =
    project.posterTheme === 'black'
      ? 'poster-btn poster-btn-solid-light'
      : project.posterTheme === 'vermilion-wipe'
        ? 'poster-btn poster-btn-vermilion-primary'
        : 'poster-btn poster-btn-solid-dark';

  const secondaryClass =
    project.posterTheme === 'black'
      ? 'poster-btn poster-btn-outline-light'
      : project.posterTheme === 'vermilion-wipe'
        ? 'poster-btn poster-btn-vermilion-secondary'
        : 'poster-btn poster-btn-outline-dark';

  const titleClass =
    project.name.includes(' ') ? 'poster-title poster-title-wide' : 'poster-title';

  const handleInternalClick = (event: MouseEvent<HTMLAnchorElement>, route: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(route, event.currentTarget);
  };

  return (
    <section
      id={isFirst ? 'work' : `project-panel-${project.id}`}
      ref={(node) => {
        revealRef.current = node;
        registerPoster(node);
      }}
      className={panelClass}
      aria-labelledby={`poster-title-${project.id}`}
    >
      {project.posterTheme === 'vermilion-wipe' && (
        <div className="wipe-curtain" aria-hidden="true" />
      )}

      <p className="panel-label">Selected work</p>

      <div className="poster-center">
        <a
          href={detailRoute}
          className="poster-title-link"
          onClick={(e) => handleInternalClick(e, detailRoute)}
          aria-label={`${project.name} — read technical details`}
        >
          {project.revealStyle === 'squares' ? (
            <span className="voltdex-mask-wrap">
              <h2 id={`poster-title-${project.id}`} className={titleClass}>
                {project.name}
              </h2>
              <span className="voltdex-squares" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <span
                    key={idx}
                    className="voltdex-square-mask"
                    style={{ '--mask-delay': `${idx * 70}ms` } as CSSProperties}
                  />
                ))}
              </span>
            </span>
          ) : (
            <h2
              id={`poster-title-${project.id}`}
              className={
                project.revealStyle === 'slide' ? `${titleClass} poster-slide-title` : titleClass
              }
            >
              {project.name}
            </h2>
          )}
        </a>

        <p
          className={
            project.revealStyle === 'slide'
              ? 'poster-sentence poster-slide-sentence'
              : 'poster-sentence'
          }
        >
          {project.posterSentence}
        </p>
      </div>

      <div className="action-row">
        {project.primaryAction.internalRoute ? (
          <a
            href={project.primaryAction.href}
            className={primaryClass}
            onClick={(e) => handleInternalClick(e, project.primaryAction.internalRoute!)}
          >
            {project.primaryAction.label}
          </a>
        ) : (
          <a
            href={project.primaryAction.href}
            className={primaryClass}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.primaryAction.label}
          </a>
        )}

        <a
          href={project.secondaryAction.href}
          className={secondaryClass}
          target="_blank"
          rel="noopener noreferrer"
        >
          {project.secondaryAction.label}
        </a>
      </div>
    </section>
  );
}

export function ProjectPosterPanels({ onNavigate }: NavigationHandler) {
  const posterNodesRef = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const valid = posterNodesRef.current.filter((n): n is HTMLElement => n !== null);
    return attachScrollTimelineFallback(valid);
  }, []);

  return (
    <>
      {HERO_PROJECTS.map((project, idx) => (
        <ProjectPoster
          key={project.id}
          project={project}
          isFirst={idx === 0}
          onNavigate={onNavigate}
          registerPoster={(node) => {
            posterNodesRef.current[idx] = node;
          }}
        />
      ))}
    </>
  );
}
