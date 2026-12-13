import { motion, MotionConfig } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';

const AXES = {
  top: ['y', -1],
  bottom: ['y', 1],
  left: ['x', -1],
  right: ['x', 1],
};

const EASE_OUT = [0.33, 1, 0.68, 1];
const EASE_IN_OUT = [0.65, 0, 0.35, 1];
const EASE_IN = [0.55, 0, 0.9, 0.45];
const CSS_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const MOVE_KEYS = ['x', 'y', 'scale', 'rotateX', 'rotateY', 'skewX'];
const INSTANT = { duration: 0 };

const SR_ONLY = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
  userSelect: 'none',
};

const PIECE_ACTIVE_STYLE = { display: 'inline-block', willChange: 'transform, filter, opacity' };
const PIECE_SETTLED_STYLE = { display: 'inline-block' };
const WORD_STYLE = { display: 'inline-flex' };

const blurTo = (px) => `blur(${Math.max(0, px)}px)`;

const buildEffect = (effect, direction, blur, distance) => {
  const [axis, sign] = AXES[direction] || AXES.top;
  const b = Math.max(0, blur);
  const d = distance;

  if (effect === 'zoom') {
    return {
      from: { filter: blurTo(b * 1.2), opacity: 0, scale: 1.35, [axis]: sign * d * 0.35 },
      steps: [
        { filter: blurTo(b * 0.2), opacity: 0.9, scale: 0.97, [axis]: -sign * d * 0.03 },
        { filter: blurTo(0), opacity: 1, scale: 1, [axis]: 0 },
      ],
      exit: { filter: blurTo(b), opacity: 0, scale: 0.82, [axis]: -sign * d * 0.2 },
      times: [0, 0.6, 1],
      fade: EASE_OUT,
      bounce: 0.25,
      settle: 0.5,
      exitEase: EASE_IN,
    };
  }

  if (effect === 'focus') {
    const soft = { filter: blurTo(b * 1.3), opacity: 0.28, scale: 1.08 };
    return {
      from: soft,
      steps: [
        { filter: blurTo(b * 0.1), opacity: 0.95, scale: 0.995 },
        { filter: blurTo(0), opacity: 1, scale: 1 },
      ],
      exit: soft,
      times: [0, 0.72, 1],
      fade: EASE_IN_OUT,
      bounce: null,
      settle: 1,
      exitEase: EASE_IN_OUT,
    };
  }

  return {
    from: { filter: blurTo(b), opacity: 0, [axis]: sign * d },
    steps: [
      { filter: blurTo(b / 2), opacity: 0.55, [axis]: (-sign * d) / 10 },
      { filter: blurTo(0), opacity: 1, [axis]: 0 },
    ],
    exit: { filter: blurTo(b), opacity: 0, [axis]: -sign * d * 0.6 },
    times: [0, 0.5, 1],
    fade: 'linear',
    bounce: 0.3,
    settle: 0.48,
    exitEase: EASE_IN,
  };
};

const buildKeyframes = (from, steps) => {
  const keys = new Set([...Object.keys(from), ...steps.flatMap((s) => Object.keys(s))]);
  const keyframes = {};
  keys.forEach((k) => {
    keyframes[k] = [from[k], ...steps.map((s) => s[k])];
  });
  return keyframes;
};

const startPhase = (trigger) =>
  trigger === 'load' ? 'in' : trigger === 'hover' || trigger === 'click' ? 'rest' : 'from';

export default function BlurText({
  as: Tag = 'h2',
  text = '',
  delay = 55,
  className = '',
  animateBy = 'words',
  direction = 'bottom',
  threshold = 0.15,
  rootMargin = '0px',
  stepDuration = 0.28,
  blur = 8,
  distance = 26,
  effect = 'blur',
  trigger = 'view',
  color,
}) {
  const ref = useRef(null);
  const [phase, setPhase] = useState(() => startPhase(trigger));
  const [settled, setSettled] = useState(phase === 'rest');
  const firstPhase = useRef(phase).current;

  const fx = useMemo(
    () => buildEffect(effect, direction, blur, distance),
    [effect, direction, blur, distance]
  );

  const fromSnapshot = fx.from;
  const toSnapshots = fx.steps;
  const restSnapshot = toSnapshots[toSnapshots.length - 1];
  const animateKeyframes = useMemo(
    () => buildKeyframes(fromSnapshot, [restSnapshot]),
    [fromSnapshot, restSnapshot]
  );

  const stepCount = toSnapshots.length + 1;
  const totalDuration = stepDuration * (stepCount - 1);
  const stagger = Math.max(0, delay) / 1000;

  const words = useMemo(() => text.split(' '), [text]);

  const pieces = useMemo(() => {
    const list = [];
    words.forEach((word, w) => {
      const isLast = w === words.length - 1;
      if (animateBy === 'words') {
        list.push({ word: w, content: isLast ? word : `${word}\u00A0`, key: `word-${w}` });
        return;
      }
      Array.from(word).forEach((char, c) =>
        list.push({ word: w, content: char, key: `char-${w}-${c}` })
      );
      if (!isLast) list.push({ word: w, content: '\u00A0', key: `space-${w}` });
    });
    return list;
  }, [words, animateBy]);

  const groups = useMemo(() => {
    const list = words.map(() => []);
    pieces.forEach((piece, index) => list[piece.word].push(index));
    return list;
  }, [words, pieces]);

  const inTotal = (totalDuration * Math.max(1, fx.settle * 2.1) + pieces.length * stagger) * 1000;

  useEffect(() => {
    if (phase !== 'from') return undefined;
    if (trigger === 'load') {
      setPhase('in');
      return undefined;
    }
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPhase((current) => (current === 'from' ? 'in' : current));
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [phase, trigger, threshold, rootMargin]);

  useEffect(() => {
    if (phase !== 'in') return undefined;
    setSettled(false);
    const timer = window.setTimeout(() => setSettled(true), inTotal);
    return () => window.clearTimeout(timer);
  }, [phase, inTotal]);

  const inTransition = (rank) => {
    const delayed = rank * stagger;
    const transition = { duration: totalDuration, delay: delayed, ease: fx.fade };
    if (fx.bounce === null) return transition;
    const move = {
      type: 'spring',
      visualDuration: totalDuration * fx.settle,
      bounce: fx.bounce,
      delay: delayed,
    };
    MOVE_KEYS.forEach((key) => {
      if (key in fromSnapshot) transition[key] = move;
    });
    return transition;
  };

  const target = phase === 'in' ? animateKeyframes : phase === 'rest' ? restSnapshot : fromSnapshot;
  const pieceStyle = settled ? PIECE_SETTLED_STYLE : PIECE_ACTIVE_STYLE;

  const renderPiece = (index) => {
    const piece = pieces[index];
    const transition = phase === 'in' ? inTransition(index) : INSTANT;
    return (
      <motion.span
        aria-hidden="true"
        key={piece.key}
        style={pieceStyle}
        initial={firstPhase === 'rest' ? false : fromSnapshot}
        animate={target}
        transition={transition}
      >
        {piece.content}
      </motion.span>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <Tag
        ref={ref}
        className={className}
        style={{ display: 'flex', flexWrap: 'wrap', color }}
      >
        <span style={SR_ONLY}>{text}</span>
        {groups.map((indices, w) => (
          <span key={`word-${w}`} style={WORD_STYLE}>
            {indices.map(renderPiece)}
          </span>
        ))}
      </Tag>
    </MotionConfig>
  );
}
