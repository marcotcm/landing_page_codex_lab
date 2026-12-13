import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';

const inlineStyles = {
  wrapper: {
    display: 'inline-block',
    whiteSpace: 'pre-wrap',
  },
  srOnly: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0,0,0,0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
  word: {
    whiteSpace: 'nowrap',
  },
  cell: {
    position: 'relative',
    display: 'inline-block',
  },
  ghost: {
    visibility: 'hidden',
  },
  glyph: {
    position: 'absolute',
    top: 0,
    left: '50%',
    transform: 'translateX(-50%)',
  },
};

const FADE_FLOOR = 0.2;
const FADE_PEAK = 0.65;
const FADE_LEAD = 6;
const SETTLE =
  'color 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.55s cubic-bezier(0.22, 1, 0.36, 1)';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const isSpace = (char) => /\s/.test(char);
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);

export default function DecryptedText({
  text,
  speed = 34,
  maxIterations = 10,
  sequential = true,
  revealDirection = 'start',
  useOriginalCharsOnly = false,
  characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//<>#',
  className = '',
  parentClassName = '',
  encryptedClassName = '',
  animateOn = 'inViewHover',
  scrambleColor = 'var(--color-cyan-400)',
  ...props
}) {
  const chars = useMemo(() => Array.from(String(text ?? '')), [text]);

  const pool = useMemo(() => {
    const letters = chars.filter((char) => !isSpace(char));
    const source = useOriginalCharsOnly ? Array.from(new Set(letters)) : Array.from(characters);
    return source.length ? source : letters;
  }, [useOriginalCharsOnly, chars, characters]);

  const startsHidden = animateOn === 'view' || animateOn === 'inViewHover';
  const hoverable = animateOn === 'hover' || animateOn === 'inViewHover';
  const step = Math.max(18, speed);

  const [frame, setFrame] = useState(() => {
    const revealed = chars.map((char) => !startsHidden || isSpace(char));
    return {
      shown: chars.map((char, index) =>
        revealed[index] ? char : pool[(char.codePointAt(0) + index * 7) % pool.length]
      ),
      revealed,
      dim: revealed.map((shown) => (shown ? 1 : FADE_FLOOR)),
    };
  });

  const containerRef = useRef(null);
  const maskRef = useRef(frame.revealed);
  const runRef = useRef(null);
  const timerRef = useRef(null);
  const playedRef = useRef(false);
  const engineRef = useRef(null);

  const revealOrder = () => {
    const order = [];
    chars.forEach((char, index) => {
      if (!isSpace(char)) order.push(index);
    });
    if (revealDirection === 'end') return order.reverse();
    if (revealDirection === 'center') {
      const middle = Math.floor(chars.length / 2);
      return order.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
    }
    return order;
  };

  const paint = () => {
    const mask = maskRef.current;
    const run = runRef.current;
    const ranks =
      run?.forward && sequential
        ? new Map(run.queue.map((index, rank) => [index, rank]))
        : null;
    const ramp =
      run?.forward && !sequential ? Math.min(1, run.iteration / Math.max(1, maxIterations)) : 0;
    const next = { shown: [], revealed: [], dim: [] };

    chars.forEach((char, index) => {
      const blank = isSpace(char);
      const hidden = !blank && !mask[index];
      const glyph = hidden ? pool[Math.floor(Math.random() * pool.length)] : char;
      next.revealed.push(!hidden);
      next.shown.push(glyph);

      if (!hidden) {
        next.dim.push(1);
      } else {
        const rank = ranks?.get(index);
        const lift = rank === undefined ? ramp : Math.max(0, 1 - rank / FADE_LEAD);
        next.dim.push(FADE_FLOOR + (FADE_PEAK - FADE_FLOOR) * lift);
      }
    });

    setFrame(next);
  };

  const stopTicker = () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
  };

  const ensureTicker = () => {
    if (timerRef.current) return;
    timerRef.current = setInterval(() => engineRef.current?.tick(), step);
  };

  const startRun = (forward, { from } = {}) => {
    runRef.current = null;
    if (from) maskRef.current = from;

    if (prefersReducedMotion()) {
      maskRef.current = chars.map((char) => forward || isSpace(char));
      paint();
      return;
    }

    const mask = maskRef.current;
    const order = revealOrder();
    const queue = sequential ? order.filter((index) => mask[index] !== forward) : [];

    runRef.current = {
      forward,
      iteration: 0,
      queue,
    };
    paint();
    ensureTicker();
  };

  const tick = () => {
    const run = runRef.current;
    if (run) {
      run.iteration += 1;
      let mask = maskRef.current;
      let done = false;

      if (sequential) {
        const index = run.queue.shift();
        if (index !== undefined && index !== null) {
          mask = mask.slice();
          mask[index] = run.forward;
        }
        done = run.queue.length === 0;
      } else {
        done = run.iteration >= maxIterations;
        if (done) mask = chars.map(() => true);
      }

      maskRef.current = mask;
      if (done) runRef.current = null;
    }

    paint();
    if (!runRef.current) stopTicker();
  };

  useIsomorphicLayoutEffect(() => {
    engineRef.current = { tick, paint, startRun };
  });

  useEffect(
    () => () => {
      clearInterval(timerRef.current);
    },
    []
  );

  useEffect(() => {
    if (animateOn !== 'view' && animateOn !== 'inViewHover') return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !playedRef.current) {
          playedRef.current = true;
          engineRef.current?.startRun(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [animateOn, chars]);

  const handleMouseEnter = () => {
    if (runRef.current) return;
    startRun(true, { from: chars.map((char) => isSpace(char)) });
  };

  const handleMouseLeave = () => {
    runRef.current = null;
    stopTicker();
    maskRef.current = chars.map(() => true);
    paint();
  };

  const groups = useMemo(() => {
    const result = [];
    let word = null;
    chars.forEach((char, index) => {
      if (isSpace(char)) {
        result.push(char);
        word = null;
        return;
      }
      if (!word) {
        word = { key: index, letters: [] };
        result.push(word);
      }
      word.letters.push(index);
    });
    return result;
  }, [chars]);

  return (
    <motion.span
      className={parentClassName}
      ref={containerRef}
      style={inlineStyles.wrapper}
      onMouseEnter={hoverable ? handleMouseEnter : undefined}
      onMouseLeave={hoverable ? handleMouseLeave : undefined}
      {...props}
    >
      <span style={inlineStyles.srOnly}>{chars.join('')}</span>
      <span aria-hidden="true">
        {groups.map((group) =>
          typeof group === 'string' ? (
            group
          ) : (
            <span key={group.key} style={inlineStyles.word}>
              {group.letters.map((index) => {
                const char = chars[index];
                const revealed = frame.revealed[index] ?? true;
                return (
                  <span
                    key={index}
                    className={revealed ? className : encryptedClassName}
                    style={{
                      ...(revealed ? {} : inlineStyles.cell),
                      transition: revealed ? SETTLE : undefined,
                      color: !revealed && scrambleColor ? scrambleColor : undefined,
                      opacity: revealed ? 1 : frame.dim[index] ?? FADE_FLOOR,
                    }}
                  >
                    {revealed ? (
                      char
                    ) : (
                      <>
                        <span style={inlineStyles.ghost}>{char}</span>
                        <span style={inlineStyles.glyph}>{frame.shown[index] ?? char}</span>
                      </>
                    )}
                  </span>
                );
              })}
            </span>
          )
        )}
      </span>
    </motion.span>
  );
}
