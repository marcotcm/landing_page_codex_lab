import { useEffect, useRef } from 'react';
import styles from './TiltedCard.module.css';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const step = (state, key, target, omega, zeta, dt) => {
  const velocity = `v${key}`;
  const steps = Math.max(1, Math.ceil(dt / (1 / 180)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    state[velocity] +=
      (omega * omega * (target - state[key]) - 2 * zeta * omega * state[velocity]) * h;
    state[key] += state[velocity] * h;
  }
  const settled = Math.abs(target - state[key]) < 0.001 && Math.abs(state[velocity]) < 0.01;
  if (settled) {
    state[key] = target;
    state[velocity] = 0;
  }
  return !settled;
};

export default function TiltedCard({
  children,
  captionText = '',
  scaleOnHover = 1.025,
  rotateAmplitude = 10,
  showTooltip = true,
  radius = 28,
  perspective = 950,
  smoothness = 0.55,
  glare = 0.42,
  glareColor = '0, 212, 255',
  className = '',
  bodyClassName = '',
}) {
  const figureRef = useRef(null);
  const bodyRef = useRef(null);
  const captionRef = useRef(null);

  useEffect(() => {
    const figure = figureRef.current;
    const body = bodyRef.current;
    if (!figure || !body) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches ?? false;
    if (reduced || coarse) return undefined;

    const state = {
      rx: 0,
      vrx: 0,
      ry: 0,
      vry: 0,
      lift: 0,
      vlift: 0,
      tip: 0,
      vtip: 0,
      shown: 0,
      vshown: 0,
      tx: 0,
      ty: 0,
    };
    const pointer = { nx: 0, ny: 0, x: 0, y: 0, inside: false, vx: 0, last: 0 };
    let rect = null;
    let raf = 0;
    let last = 0;

    const omega = 20 * Math.pow(0.2, clamp(smoothness, 0, 1));
    const zeta = 1 - 0.28 * clamp(smoothness, 0, 1);
    const amp = clamp(rotateAmplitude, 0, 35);

    const frame = (now) => {
      raf = 0;
      const dt = clamp((now - last) / 1000 || 0, 0, 0.05);
      last = now;
      let busy = false;

      const inputX = pointer.inside ? pointer.nx : 0;
      const inputY = pointer.inside ? pointer.ny : 0;
      const lifted = pointer.inside ? 1 : 0;

      busy = step(state, 'rx', -inputY * amp, omega, zeta, dt) || busy;
      busy = step(state, 'ry', inputX * amp, omega, zeta, dt) || busy;
      busy = step(state, 'lift', lifted, omega, Math.max(zeta, 0.85), dt) || busy;

      const scale = 1 + (scaleOnHover - 1) * state.lift;
      body.style.transform = `rotateX(${state.rx.toFixed(3)}deg) rotateY(${state.ry.toFixed(
        3
      )}deg) scale(${scale.toFixed(4)})`;

      const reach = Math.max(amp, 1);
      body.style.setProperty('--tc-gx', `${(50 + (state.ry / reach) * 46).toFixed(2)}%`);
      body.style.setProperty('--tc-gy', `${(50 - (state.rx / reach) * 46).toFixed(2)}%`);
      const energy = Math.min(1, Math.hypot(state.rx, state.ry) / reach);
      body.style.setProperty('--tc-glare', (glare * Math.max(state.lift, energy)).toFixed(3));

      const caption = captionRef.current;
      if (caption && showTooltip && captionText) {
        busy = step(state, 'shown', pointer.inside ? 1 : 0, 16, 1, dt) || busy;
        const follow = 1 - Math.exp(-dt / 0.04);
        state.tx += (pointer.x - state.tx) * follow;
        state.ty += (pointer.y - state.ty) * follow;
        if (Math.abs(pointer.x - state.tx) + Math.abs(pointer.y - state.ty) > 0.25) busy = true;
        pointer.vx *= Math.exp(-dt / 0.08);
        busy = step(state, 'tip', clamp(-pointer.vx * 0.01, -12, 12), 18, 0.65, dt) || busy;
        caption.style.transform = `translate3d(${state.tx.toFixed(1)}px, ${state.ty.toFixed(
          1
        )}px, 0) rotate(${state.tip.toFixed(2)}deg)`;
        caption.style.opacity = Math.max(0, state.shown).toFixed(3);
      }

      if (busy) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const updatePointer = (e) => {
      if (!rect) rect = figure.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      const elapsed = Math.max(8, now - (pointer.last || now - 16)) / 1000;
      pointer.vx += ((x - pointer.x) / elapsed - pointer.vx) * 0.45;
      pointer.last = now;
      pointer.x = x;
      pointer.y = y;
      pointer.nx = clamp((x - rect.width / 2) / Math.max(1, rect.width / 2), -1, 1);
      pointer.ny = clamp((y - rect.height / 2) / Math.max(1, rect.height / 2), -1, 1);
    };

    const onEnter = (e) => {
      if (e.pointerType === 'touch') return;
      rect = figure.getBoundingClientRect();
      pointer.inside = true;
      updatePointer(e);
      state.tx = pointer.x;
      state.ty = pointer.y;
      pointer.vx = 0;
      wake();
    };

    const onMove = (e) => {
      if (e.pointerType === 'touch' || !pointer.inside) return;
      updatePointer(e);
      wake();
    };

    const onLeave = () => {
      pointer.inside = false;
      pointer.vx = 0;
      rect = null;
      wake();
    };

    figure.addEventListener('pointerenter', onEnter);
    figure.addEventListener('pointermove', onMove);
    figure.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      figure.removeEventListener('pointerenter', onEnter);
      figure.removeEventListener('pointermove', onMove);
      figure.removeEventListener('pointerleave', onLeave);
    };
  }, [rotateAmplitude, scaleOnHover, smoothness, glare, showTooltip, captionText]);

  return (
    <figure
      ref={figureRef}
      className={`${styles.tiltedCard} ${className}`.trim()}
      style={{ perspective: `${perspective}px` }}
    >
      <div
        ref={bodyRef}
        className={`${styles.body} ${bodyClassName}`.trim()}
        style={{
          '--tc-radius': `${radius}px`,
          '--tc-glare-rgb': glareColor,
        }}
      >
        {children}
        <span className={styles.glare} aria-hidden="true" />
        <span className={styles.edge} aria-hidden="true" />
      </div>
      {showTooltip && captionText && (
        <figcaption ref={captionRef} className={styles.caption} aria-hidden="true">
          {captionText}
        </figcaption>
      )}
    </figure>
  );
}
