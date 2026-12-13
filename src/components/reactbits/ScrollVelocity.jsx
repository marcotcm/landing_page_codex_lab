import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  useVelocity,
} from 'motion/react';
import styles from './ScrollVelocity.module.css';

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

function useElementWidth(ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const obs = new ResizeObserver(([entry]) => {
      setWidth(entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return width;
}

function VelocityRow({
  children,
  baseVelocity,
  numCopies = 5,
  separator = '◆',
  pauseOnHover = true,
  hoveredRef,
  isInViewRef,
  skewAmount = 4,
  outline = false,
  draggable = true,
}) {
  const baseX = useMotionValue(0);
  const skewX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const reduceMotion = useReducedMotion();

  const copyRef = useRef(null);
  const copyWidth = useElementWidth(copyRef);

  const x = useTransform(baseX, (v) => {
    if (copyWidth === 0) return '0px';
    return `${wrap(-copyWidth, 0, v)}px`;
  });

  const directionFactor = useRef(1);
  const smoothVel = useRef(0);
  const pace = useRef(1);
  const fling = useRef(0);
  const drag = useRef({ active: false, pointerId: -1, lastX: 0, lastTime: 0, velocity: 0 });

  useAnimationFrame((_, delta) => {
    if (reduceMotion || !isInViewRef.current) return;

    const grab = drag.current;
    const dt = Math.min(delta, 48) / 1000;
    const targetPace = grab.active || (pauseOnHover && hoveredRef.current) ? 0.15 : 1;
    pace.current += (targetPace - pace.current) * 0.12;

    const rawVel = scrollVelocity.get();
    smoothVel.current += (rawVel - smoothVel.current) * 0.14;
    const vf = smoothVel.current / 280;

    if (vf < -0.05) directionFactor.current = -1;
    else if (vf > 0.05) directionFactor.current = 1;

    let moveBy = directionFactor.current * baseVelocity * dt;
    moveBy += directionFactor.current * moveBy * Math.min(Math.abs(vf), 3.6);
    let travel = moveBy * pace.current;

    if (!grab.active && fling.current !== 0) {
      travel += fling.current * dt;
      fling.current *= Math.exp(-delta / 400);
      if (Math.abs(fling.current) < 4) fling.current = 0;
    }

    baseX.set(baseX.get() + travel);

    if (skewAmount > 0) {
      const surge = Math.tanh(Math.abs(smoothVel.current) / 1400);
      const heading = Math.sign(travel) || directionFactor.current * Math.sign(baseVelocity);
      const nextSkew = skewX.get() + (-heading * skewAmount * surge - skewX.get()) * 0.14;
      skewX.set(Math.abs(nextSkew) < 0.02 ? 0 : nextSkew);
    }
  });

  const onPointerDown = (e) => {
    if (!draggable || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const grab = drag.current;
    grab.active = true;
    grab.pointerId = e.pointerId;
    grab.lastX = e.clientX;
    grab.lastTime = e.timeStamp;
    grab.velocity = 0;
    fling.current = 0;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const grab = drag.current;
    if (!grab.active || e.pointerId !== grab.pointerId) return;
    const dx = e.clientX - grab.lastX;
    const dt = Math.max(e.timeStamp - grab.lastTime, 1);
    grab.lastX = e.clientX;
    grab.lastTime = e.timeStamp;
    baseX.set(baseX.get() + dx);
    grab.velocity += ((dx / dt) * 1000 - grab.velocity) * 0.35;
  };

  const onPointerUp = (e) => {
    const grab = drag.current;
    if (!grab.active || e.pointerId !== grab.pointerId) return;
    grab.active = false;
    const resting = e.timeStamp - grab.lastTime > 90;
    fling.current = resting ? 0 : Math.max(-3500, Math.min(3500, grab.velocity));
    grab.velocity = 0;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const copies = [];
  for (let i = 0; i < numCopies; i++) {
    copies.push(
      <span
        key={i}
        ref={i === 0 ? copyRef : null}
        aria-hidden={i > 0 ? true : undefined}
        className={styles.copy}
      >
        {children}
        {separator && <span className={styles.sep}>{separator}</span>}
      </span>
    );
  }

  return (
    <div
      className={`${styles.row} ${draggable ? styles.draggable : ''}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <motion.div
        className={`${styles.scroller} ${outline ? styles.outline : ''}`}
        style={{ x, skewX }}
      >
        {copies}
      </motion.div>
    </div>
  );
}

export default function ScrollVelocity({
  texts = [],
  velocity = 58,
  separator = '◆',
  pauseOnHover = true,
  skewAmount = 5,
  outlineAlternate = true,
  draggable = true,
}) {
  const sectionRef = useRef(null);
  const hoveredRef = useRef(false);
  const isInViewRef = useRef(true);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        isInViewRef.current = entry.isIntersecting;
      },
      { rootMargin: '120px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.wrapper}
      aria-label="Capacidades operativas de Codex Lab"
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
    >
      {texts.map((text, idx) => (
        <VelocityRow
          key={idx}
          baseVelocity={idx % 2 !== 0 ? -velocity : velocity}
          separator={separator}
          pauseOnHover={pauseOnHover}
          hoveredRef={hoveredRef}
          isInViewRef={isInViewRef}
          skewAmount={skewAmount}
          outline={outlineAlternate && idx % 2 !== 0}
          draggable={draggable}
        >
          {text}
        </VelocityRow>
      ))}
    </section>
  );
}
