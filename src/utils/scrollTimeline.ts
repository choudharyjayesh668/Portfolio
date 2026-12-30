/**
 * Lightweight scroll-linked fallback for browsers without native CSS view() timelines.
 * Updates CSS custom properties directly on visible panels via IntersectionObserver + rAF
 * with zero React re-renders per scroll frame.
 */
export function attachScrollTimelineFallback(panels: HTMLElement[]): () => void {
  if (typeof window === 'undefined' || panels.length === 0) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const supportsViewTimeline =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('animation-timeline: view()');

  if (reduced.matches || supportsViewTimeline || typeof IntersectionObserver === 'undefined') {
    return () => {};
  }

  const visible = new Set<HTMLElement>();
  let rafId = 0;

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight || 720;
    const travel = vh < 560 ? 14 : 38;

    for (const panel of visible) {
      const rect = panel.getBoundingClientRect();
      // Progress 0 as top enters bottom of viewport -> 0.5 centered -> 1 as bottom exits top
      const span = vh + rect.height;
      const progress = Math.max(0, Math.min(1, (vh - rect.top) / span));

      // Piece-wise weight curve: 100 -> 415 -> 650 (held 0.44..0.56) -> 415 -> 100
      let weight = 650;
      if (progress < 0.25) {
        weight = 100 + (progress / 0.25) * 315;
      } else if (progress < 0.44) {
        weight = 415 + ((progress - 0.25) / 0.19) * 235;
      } else if (progress <= 0.56) {
        weight = 650;
      } else if (progress < 0.75) {
        weight = 650 - ((progress - 0.56) / 0.19) * 235;
      } else {
        weight = 415 - ((progress - 0.75) / 0.25) * 315;
      }

      const yVh = -travel + progress * (travel * 2);
      panel.style.setProperty('--fallback-weight', String(Math.round(weight)));
      panel.style.setProperty('--fallback-y', `${yVh.toFixed(2)}svh`);
    }
  };

  const schedule = () => {
    if (!rafId && visible.size > 0) {
      rafId = window.requestAnimationFrame(update);
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) visible.add(el);
        else visible.delete(el);
      }
      schedule();
    },
    { rootMargin: '120px 0px' }
  );

  for (const panel of panels) {
    panel.dataset.scrollFallback = 'true';
    observer.observe(panel);
  }

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  schedule();

  return () => {
    observer.disconnect();
    window.cancelAnimationFrame(rafId);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
  };
}
