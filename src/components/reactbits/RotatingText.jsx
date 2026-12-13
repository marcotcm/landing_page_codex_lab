import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  motion,
  AnimatePresence,
  MotionConfig,
  animate as animateValue,
  useMotionValue,
  useReducedMotion,
} from 'motion/react';
import styles from './RotatingText.module.css';

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const segmenter =
  typeof Intl !== 'undefined' && Intl.Segmenter
    ? new Intl.Segmenter('es', { granularity: 'grapheme' })
    : null;

const splitIntoCharacters = (text) =>
  segmenter ? Array.from(segmenter.segment(text), (s) => s.segment) : Array.from(text);

const WIDTH_SPRING = { type: 'spring', damping: 34, stiffness: 320 };

const EFFECTS = {
  slide: (up) => ({
    initial: { y: up ? '100%' : '-100%', opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: up ? '-115%' : '115%', opacity: 0 },
    transition: { type: 'spring', damping: 26, stiffness: 320 },
  }),
  flip: (up) => ({
    initial: { rotateX: up ? -90 : 90, opacity: 0, transformPerspective: 480 },
    animate: { rotateX: 0, opacity: 1, transformPerspective: 480 },
    exit: { rotateX: up ? 90 : -90, opacity: 0, transformPerspective: 480 },
    transition: { type: 'tween', duration: 0.52, ease: [0.34, 1.4, 0.64, 1] },
    exitTransition: { type: 'tween', duration: 0.28, ease: [0.5, 0, 0.75, 0] },
  }),
};

const RotatingText = forwardRef((props, ref) => {
  const {
    texts,
    transition,
    initial,
    animate,
    exit,
    effect = 'slide',
    direction = 'up',
    highlight = true,
    animatePresenceMode = 'wait',
    animatePresenceInitial = false,
    rotationInterval = 2800,
    staggerDuration = 0.018,
    staggerFrom = 'first',
    loop = true,
    auto = true,
    pauseOnHover = true,
    splitBy = 'characters',
    onNext,
    mainClassName,
    splitLevelClassName,
    elementLevelClassName,
    style,
    ...rest
  } = props;

  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const rootRef = useRef(null);
  const indexRef = useRef(0);
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;

  const contentRef = useRef(null);
  const width = useMotionValue('auto');
  const reduceMotion = useReducedMotion();

  const lastIndex = Math.max(texts.length - 1, 0);
  const activeIndex = Math.min(currentTextIndex, lastIndex);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const elements = useMemo(() => {
    const currentText = texts[activeIndex] ?? '';
    if (splitBy === 'characters') {
      const words = currentText.split(' ');
      return words.map((word, i) => ({
        characters: splitIntoCharacters(word),
        needsSpace: i !== words.length - 1,
      }));
    }
    return currentText.split(' ').map((word, i, arr) => ({
      characters: [word],
      needsSpace: i !== arr.length - 1,
    }));
  }, [texts, activeIndex, splitBy]);

  const totalChars = useMemo(
    () => elements.reduce((sum, word) => sum + word.characters.length, 0),
    [elements]
  );

  const getStaggerDelay = (index) => {
    if (staggerFrom === 'last') return (totalChars - 1 - index) * staggerDuration;
    if (staggerFrom === 'center') return Math.abs(Math.floor(totalChars / 2) - index) * staggerDuration;
    return index * staggerDuration;
  };

  const goTo = useCallback((index) => {
    if (index === indexRef.current) return;
    indexRef.current = index;
    setCurrentTextIndex(index);
    onNextRef.current?.(index);
  }, []);

  const next = useCallback(() => {
    const current = Math.min(indexRef.current, lastIndex);
    goTo(current < lastIndex ? current + 1 : loop ? 0 : current);
  }, [lastIndex, loop, goTo]);

  useImperativeHandle(ref, () => ({ next, goTo }), [next, goTo]);

  const paused = (pauseOnHover && hovered) || !isVisible;

  useEffect(() => {
    if (!auto || paused) return undefined;
    const timeoutId = setTimeout(next, rotationInterval);
    return () => clearTimeout(timeoutId);
  }, [next, rotationInterval, auto, paused, activeIndex]);

  useIsomorphicLayoutEffect(() => {
    const content = contentRef.current;
    if (!highlight || !content) {
      width.set('auto');
      return undefined;
    }
    let controls = null;
    let settled = false;
    const fit = () => {
      const target = content.offsetWidth + 2;
      controls?.stop();
      if (!settled || reduceMotion) {
        settled = true;
        width.set(target);
        return;
      }
      controls = animateValue(width, target, WIDTH_SPRING);
    };
    fit();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    observer?.observe(content);
    return () => {
      observer?.disconnect();
      controls?.stop();
    };
  }, [highlight, reduceMotion, width, activeIndex]);

  const motionPreset = (EFFECTS[effect] ?? EFFECTS.slide)(direction !== 'down');
  const enterState = initial ?? motionPreset.initial;
  const restState = animate ?? motionPreset.animate;
  const leaveState = exit ?? motionPreset.exit;
  const charTransition = transition ?? motionPreset.transition;
  const exitTransition = transition || exit ? null : motionPreset.exitTransition;

  const blockStyle = highlight ? { ...style, width } : style;

  const presence = (
    <AnimatePresence mode={animatePresenceMode} initial={animatePresenceInitial}>
      <motion.span key={activeIndex} className={styles.rotate} aria-hidden="true">
        {elements.map((wordObj, wordIndex, array) => {
          const previousCharsCount = array
            .slice(0, wordIndex)
            .reduce((sum, word) => sum + word.characters.length, 0);
          return (
            <span key={wordIndex} className={cn(styles.word, splitLevelClassName)}>
              {wordObj.characters.map((char, charIndex) => {
                const delay = getStaggerDelay(previousCharsCount + charIndex);
                return (
                  <motion.span
                    key={charIndex}
                    initial={enterState}
                    animate={restState}
                    exit={
                      exitTransition
                        ? { ...leaveState, transition: { ...exitTransition, delay } }
                        : leaveState
                    }
                    transition={{ ...charTransition, delay }}
                    className={cn(styles.element, elementLevelClassName)}
                  >
                    {char}
                  </motion.span>
                );
              })}
              {wordObj.needsSpace && <span className={styles.space}> </span>}
            </span>
          );
        })}
      </motion.span>
    </AnimatePresence>
  );

  return (
    <MotionConfig reducedMotion="user">
      <motion.span
        ref={rootRef}
        className={cn(styles.rotate, highlight && styles.highlight, mainClassName)}
        {...rest}
        style={blockStyle}
        onMouseEnter={() => pauseOnHover && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <span className={styles.srOnly}>{texts[activeIndex]}</span>
        {highlight ? (
          <span ref={contentRef} className={styles.highlightContent}>
            {presence}
          </span>
        ) : (
          presence
        )}
      </motion.span>
    </MotionConfig>
  );
});

RotatingText.displayName = 'RotatingText';
export default RotatingText;
