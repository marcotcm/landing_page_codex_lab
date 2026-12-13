import { useEffect, useRef } from 'react';
import styles from './GlareHover.module.css';

const smootherstep = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const bump = (t, center, half) => {
  const distance = Math.abs(t - center);
  return distance >= half ? 0 : smootherstep(1 - distance / half);
};

const PROFILES = {
  streak: (t, s) => bump(t, 0.5, 0.06 + 0.16 * s) + 0.32 * bump(t, 0.5, 0.5),
  twin: (t, s) =>
    bump(t, 0.36, 0.08 + 0.18 * s) + 0.85 * bump(t, 0.7, 0.03 + 0.06 * s) + 0.26 * bump(t, 0.5, 0.5),
};

const gradient = (color, opacity, variant, softness) => {
  const profile = PROFILES[variant] ?? PROFILES.twin;
  const stops = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const alpha = Math.round(Math.min(1, profile(t, softness) * opacity) * 1000) / 10;
    return `color-mix(in srgb, ${color} ${alpha}%, transparent) ${(t * 100).toFixed(1)}%`;
  });
  return `linear-gradient(90deg, ${stops.join(', ')})`;
};

const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;

export default function GlareHover({
  children,
  glareColor = '#ffffff',
  glareOpacity = 0.24,
  glareAngle = -38,
  glareSize = 34,
  softness = 0.65,
  variant = 'twin',
  transitionDuration = 620,
  playOnce = false,
  className = '',
  style = {},
}) {
  const rootRef = useRef(null);
  const glareRef = useRef(null);
  const bandRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const glare = glareRef.current;
    const band = bandRef.current;
    if (!root || !glare || !band) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return undefined;

    const geometry = { bandW: 0, reach: 0, ux: 0, uy: -1 };
    const state = { pos: 0, sweep: null };
    let raf = 0;

    const write = () => {
      band.style.transform = `translate(-50%, -50%) rotate(${
        glareAngle - 90
      }deg) translate3d(${state.pos.toFixed(2)}px, 0, 0)`;
    };

    const measure = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      const rad = (glareAngle * Math.PI) / 180;
      const ux = Math.sin(rad);
      const uy = -Math.cos(rad);
      const diag = Math.hypot(w, h);
      const bandW = Math.max(12, (diag * glareSize) / 100);
      const reach = (Math.abs(w * ux) + Math.abs(h * uy)) / 2 + bandW / 2 + 4;
      Object.assign(geometry, { bandW, reach, ux, uy });
      band.style.width = `${bandW}px`;
      band.style.height = `${diag + bandW}px`;
      if (!state.sweep) state.pos = -reach;
      write();
    };

    const frame = (now) => {
      raf = 0;
      if (!state.sweep) return;
      const t = Math.min(1, (now - state.sweep.start) / state.sweep.duration);
      state.pos = state.sweep.from + (state.sweep.to - state.sweep.from) * ease(t);
      write();
      if (t < 1) {
        raf = requestAnimationFrame(frame);
      } else {
        state.sweep = null;
      }
    };

    const sweep = (sign) => {
      if (!geometry.reach) return;
      const end = sign * geometry.reach;
      const from = state.sweep || Math.abs(state.pos) < geometry.reach ? state.pos : -end;
      if (from === end) return;
      const share = Math.abs(end - from) / (2 * geometry.reach);
      state.sweep = {
        from,
        to: end,
        start: performance.now(),
        duration: Math.max(140, transitionDuration * share),
      };
      glare.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const along = (e) => {
      const rect = root.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      return dx * geometry.ux + dy * geometry.uy;
    };

    const onEnter = (e) => {
      if (e.pointerType === 'touch') return;
      sweep(along(e) > 0 ? -1 : 1);
    };

    const onLeave = (e) => {
      if (e.pointerType === 'touch' || playOnce) return;
      sweep(along(e) > 0 ? 1 : -1);
    };

    measure();
    const resizeObs = new ResizeObserver(measure);
    resizeObs.observe(root);

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(raf);
      resizeObs.disconnect();
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
    };
  }, [glareAngle, glareSize, transitionDuration, playOnce]);

  const glareBg = gradient(glareColor, glareOpacity, variant, softness);

  return (
    <div
      ref={rootRef}
      className={`${styles.glareHover} ${className}`.trim()}
      style={{ '--gh-glare': glareBg, ...style }}
    >
      {children}
      <span ref={glareRef} className={styles.glare} aria-hidden="true">
        <span ref={bandRef} className={styles.band} />
      </span>
    </div>
  );
}
