import type { CSSProperties } from 'react';
import { PROFILE } from '../data/portfolioContent';

function AnimatedLine({
  text,
  startIndex,
  rippleTailCount = 0,
  withDot = false,
}: {
  text: string;
  startIndex: number;
  rippleTailCount?: number;
  withDot?: boolean;
}) {
  const words = text.split(' ');
  const rippleStart = rippleTailCount > 0 ? text.length - rippleTailCount : text.length;
  let cursor = 0;

  return (
    <span className="opening-line" aria-hidden="true">
      {words.map((word, wIdx) => {
        const wordStart = cursor;
        cursor += word.length + 1;
        const isLastWord = wIdx === words.length - 1;

        return (
          <span key={wIdx} className="opening-word-wrap">
            <span className="opening-word">
              {[...word].map((char, cIdx) => {
                const lineIdx = wordStart + cIdx;
                const globalIdx = startIndex + lineIdx;
                const isRipple = lineIdx >= rippleStart;
                const style = {
                  '--char-delay': `${globalIdx * 10}ms`,
                  ...(isRipple
                    ? { '--ripple-delay': `${780 + (lineIdx - rippleStart) * 26}ms` }
                    : {}),
                } as CSSProperties;

                return (
                  <span
                    key={globalIdx}
                    className={isRipple ? 'opening-char opening-char-ripple' : 'opening-char'}
                    style={style}
                  >
                    {char}
                  </span>
                );
              })}
              {withDot && isLastWord && <span className="opening-dot" aria-hidden="true" />}
            </span>
            {!isLastWord && <span className="opening-space"> </span>}
          </span>
        );
      })}
    </span>
  );
}

export function OpeningPanel() {
  const line1 = PROFILE.openingLine1;
  const line2 = PROFILE.openingLine2;

  return (
    <section id="opening" className="panel panel-white opening-panel" aria-label="Introduction">
      <div className="opening-stage">
        <p className="panel-label">{PROFILE.name}</p>
        <h1 className="opening-h1" aria-label={`${line1} ${line2}.`}>
          <AnimatedLine text={line1} startIndex={0} />
          <AnimatedLine text={line2} startIndex={line1.length + 1} rippleTailCount={6} withDot />
        </h1>
      </div>

      <a className="opening-arrow" href="#open-source" aria-label="Explore Jayesh’s work">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="M10 3v13m0 0-5.5-5.5M10 16l5.5-5.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="square"
          />
        </svg>
      </a>
    </section>
  );
}
