import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { FOOTER_LINKS, PROFILE } from '../data/portfolioContent';

const LazyJcMonogramCanvas = lazy(() => import('./JcMonogramCanvas'));

// Static isometric SVG fallback of the exact JC cube monogram + single white accent cube
const SVG_GRID = [
  '11111..01111..',
  '00010..11001..',
  '00010..10000..',
  '00010..10000..',
  '10010..10000..',
  '10010..11001..',
  '01100..01111.W',
];

function IsometricCube({
  x,
  y,
  size,
  white,
}: {
  x: number;
  y: number;
  size: number;
  white?: boolean;
}) {
  const dx = size * 0.42;
  const dy = size * 0.28;
  const top = white ? '#FFFFFF' : '#242424';
  const side = white ? '#DCDCDC' : '#000000';
  const front = white ? '#F2F2F2' : '#121212';

  return (
    <g>
      <polygon
        points={`${x},${y} ${x + dx},${y - dy} ${x + size + dx},${y - dy} ${x + size},${y}`}
        fill={top}
      />
      <polygon
        points={`${x + size},${y} ${x + size + dx},${y - dy} ${x + size + dx},${y + size - dy} ${x + size},${y + size}`}
        fill={side}
      />
      <rect x={x} y={y} width={size} height={size} fill={front} />
    </g>
  );
}

export function JcMonogramSvgFallback() {
  const size = 20;
  const gap = 5;
  const step = size + gap;
  const cubes: Array<{ x: number; y: number; white?: boolean; key: string }> = [];

  SVG_GRID.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch === '1' || ch === 'W') {
        cubes.push({
          x: 20 + c * step,
          y: 26 + r * step,
          white: ch === 'W',
          key: `${r}-${c}`,
        });
      }
    });
  });

  return (
    <svg
      className="monogram-svg-fallback"
      viewBox="0 0 396 220"
      role="img"
      aria-label="JC isometric cube monogram"
    >
      {cubes.map((cube) => (
        <IsometricCube
          key={cube.key}
          x={cube.x}
          y={cube.y}
          size={size}
          white={cube.white}
        />
      ))}
    </svg>
  );
}

export function ContactFooterPanel() {
  const footerRef = useRef<HTMLElement | null>(null);
  const emailRef = useRef<HTMLAnchorElement | null>(null);
  const [shouldLoad3d, setShouldLoad3d] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [emailFontPx, setEmailFontPx] = useState<number>(64);
  const [copyState, setCopyState] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Lazy-load Three.js scene only when footer approaches the viewport
  useEffect(() => {
    const el = footerRef.current;
    if (!el || reducedMotion || webglFailed || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3d(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion, webglFailed]);

  // Measure and fit email to ~91vw after Hanken Grotesk finishes loading
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fitEmail = () => {
      const link = emailRef.current;
      if (!link) return;
      const vw = window.innerWidth;
      const targetWidth = vw * 0.9;
      const narrow = vw <= 480;
      const probeSize = 100;

      // Measure unwrapped longest line so the fitted font never clips on mobile
      const probe = document.createElement('span');
      const cs = getComputedStyle(link);
      probe.style.position = 'fixed';
      probe.style.visibility = 'hidden';
      probe.style.whiteSpace = 'nowrap';
      probe.style.fontFamily = cs.fontFamily;
      probe.style.fontWeight = cs.fontWeight;
      probe.style.letterSpacing = cs.letterSpacing;
      probe.style.fontSize = `${probeSize}px`;
      probe.textContent = narrow ? PROFILE.email.split('@')[0] : PROFILE.email;
      document.body.appendChild(probe);
      const measured = probe.getBoundingClientRect().width;
      document.body.removeChild(probe);

      if (measured > 0) {
        const fitted = Math.floor((targetWidth / measured) * probeSize);
        const clamped = Math.max(24, Math.min(narrow ? 56 : 114, fitted));
        setEmailFontPx(clamped);
        link.style.fontSize = `${clamped}px`;
      }
    };

    fitEmail();
    const fontsReady = document.fonts?.ready;
    fontsReady?.then(fitEmail).catch(() => {});
    window.addEventListener('resize', fitEmail);
    return () => window.removeEventListener('resize', fitEmail);
  }, []);

  const handleFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handleCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(PROFILE.email);
      setCopyState('success');
    } catch {
      setCopyState('error');
    }
  };

  const [localPart, domainPart] = PROFILE.email.split('@');
  const use3d = shouldLoad3d && !reducedMotion && !webglFailed;

  return (
    <footer
      id="contact"
      ref={footerRef}
      className="panel panel-vermilion contact-panel"
      aria-label="Contact"
    >
      <div className="monogram-stage">
        {use3d ? (
          <Suspense fallback={<JcMonogramSvgFallback />}>
            <LazyJcMonogramCanvas onFallback={handleFallback} />
          </Suspense>
        ) : (
          <JcMonogramSvgFallback />
        )}
      </div>

      <div className="contact-email-band">
        <a
          ref={emailRef}
          href={`mailto:${PROFILE.email}`}
          aria-label={PROFILE.email}
          className="contact-email-link"
          style={{ fontSize: `${emailFontPx}px` }}
        >
          {localPart}
          <span className="email-break-sm">@{domainPart}</span>
        </a>

        <div className="copy-email-row">
          <button type="button" className="copy-email-btn" onClick={handleCopy}>
            {copyState === 'success' ? 'Copied email' : 'Copy email'}
          </button>
          <p className="copy-email-status" role="status" aria-live="polite">
            {copyState === 'success'
              ? `Copied ${PROFILE.email}`
              : copyState === 'error'
                ? 'Could not copy automatically — select the address above.'
                : ''}
          </p>
        </div>
      </div>

      <nav className="footer-link-bar" aria-label="External profiles">
        {FOOTER_LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="footer-bar-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            {link.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
