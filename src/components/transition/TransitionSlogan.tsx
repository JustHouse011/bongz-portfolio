import type { Ref } from 'react';
import { brandSlogan } from '../../config/typography';
import { splitGlyphs, splitWords } from '../typography/splitText';

/** Desktop: one line per sentence. Mobile: a deliberate break before the last word. */
const halves = (line: string) => {
  const words = splitWords(line);
  return [words.slice(0, -1), words.slice(-1)];
};

/**
 * The brand slogan composition of the Creative Engine transition (Phase 9.2).
 * Decorative: the whole overlay is aria-hidden, so split glyphs are never announced.
 */
export function TransitionSlogan({ labelRef }: { labelRef: Ref<HTMLSpanElement> }) {
  return <div className="engine-slogan">
    <p className="engine-destination"><i /><span ref={labelRef} className="engine-title" /></p>
    <div className="engine-slogan-lines" data-slogan={brandSlogan.join(' ')}>
      {brandSlogan.map((line, lineIndex) => <span className={`engine-slogan-line engine-slogan-line-${lineIndex + 1}`} key={line}>
        {halves(line).map((part, partIndex) => <span className="engine-slogan-mask" key={partIndex}><span className="engine-slogan-content">
          {part.map((word, wordIndex) => <span className="engine-slogan-word" key={wordIndex}>
            {splitGlyphs(word).map((char, charIndex) => <span className="engine-slogan-char" key={charIndex}>{char}</span>)}
          </span>)}
        </span></span>)}
      </span>)}
    </div>
  </div>;
}
