import { useEffect, useRef } from 'react';
import styles from './StarBorder.module.css';

const BLEED = 24;
const TAU = Math.PI * 2;
const WHITE = [255, 255, 255];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const wrap = (value, total) => ((value % total) + total) % total;
const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const rgba = (rgb, alpha) =>
  `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(
    alpha,
    0,
    1
  ).toFixed(3)})`;

const hexToRgb = (hex) => {
  const clean = String(hex || '#00d4ff').replace('#', '');
  const n = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(n)) return WHITE;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const outline = (width, height, radius) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const arc = (Math.PI * r) / 2;
  const across = Math.max(0, width - 2 * r);
  const down = Math.max(0, height - 2 * r);
  const segments = [
    { length: across, x: r, y: 0, dx: 1, dy: 0, angle: null },
    { length: arc, x: width - r, y: r, dx: 0, dy: 0, angle: -Math.PI / 2 },
    { length: down, x: width, y: r, dx: 0, dy: 1, angle: null },
    { length: arc, x: width - r, y: height - r, dx: 0, dy: 0, angle: 0 },
    { length: across, x: width - r, y: height, dx: -1, dy: 0, angle: null },
    { length: arc, x: r, y: height - r, dx: 0, dy: 0, angle: Math.PI / 2 },
    { length: down, x: 0, y: height - r, dx: 0, dy: -1, angle: null },
    { length: arc, x: r, y: r, dx: 0, dy: 0, angle: Math.PI },
  ];
  return {
    r,
    segments,
    total: Math.max(
      1,
      segments.reduce((sum, segment) => sum + segment.length, 0)
    ),
  };
};

const pointAt = (shape, distance, point) => {
  let s = wrap(distance, shape.total);
  for (const segment of shape.segments) {
    if (segment.length > 0 && s <= segment.length) {
      if (segment.angle === null) {
        point.x = segment.x + segment.dx * s;
        point.y = segment.y + segment.dy * s;
      } else {
        const angle = segment.angle + s / shape.r;
        point.x = segment.x + Math.cos(angle) * shape.r;
        point.y = segment.y + Math.sin(angle) * shape.r;
      }
      return point;
    }
    s -= segment.length;
  }
  return point;
};

export default function StarBorder({
  as: Component = 'div',
  children,
  className = '',
  style,
  color = '#00d4ff',
  trailColor = '#8b5cf6',
  duration = 7,
  thickness = 1.5,
  radius = 30,
  trailLength = 0.22,
  stars = 2,
  glow = 0.55,
  ...rest
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduce) return undefined;

    const headColor = hexToRgb(color);
    const tailColor = hexToRgb(trailColor);
    const point = { x: 0, y: 0 };
    const state = { width: 0, height: 0, dpr: 1, phase: 0, visible: false };
    let raf = 0;
    let last = performance.now();
    let alive = true;

    const measure = () => {
      state.width = root.offsetWidth;
      state.height = root.offsetHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round((state.width + BLEED * 2) * state.dpr));
      canvas.height = Math.max(1, Math.round((state.height + BLEED * 2) * state.dpr));
    };

    const frame = (now) => {
      raf = 0;
      if (!alive || !state.visible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      const shape = outline(
        Math.max(1, state.width - thickness),
        Math.max(1, state.height - thickness),
        radius - thickness / 2
      );
      const speed = shape.total / Math.max(0.5, duration);
      state.phase = wrap(state.phase + speed * dt, shape.total);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const offset = (BLEED + thickness / 2) * state.dpr;
      ctx.setTransform(state.dpr, 0, 0, state.dpr, offset, offset);
      ctx.globalCompositeOperation = 'lighter';

      const spacing = shape.total / stars;
      const length = Math.min(shape.total * trailLength, spacing * 0.85);
      const steps = clamp(Math.ceil(length / 4), 6, 48);

      for (let star = 0; star < stars; star++) {
        const head = state.phase + star * spacing;
        pointAt(shape, head, point);
        let px = point.x;
        let py = point.y;

        for (let i = 1; i <= steps; i++) {
          pointAt(shape, head - length * (i / steps), point);
          const u = 1 - (i - 0.5) / steps;
          const fade = u * u;
          let tone = mix(tailColor, headColor, u);
          tone = mix(tone, WHITE, u ** 5 * 0.55);
          ctx.lineCap = i === 1 ? 'round' : 'butt';
          ctx.lineWidth = thickness + 3 * glow;
          ctx.strokeStyle = rgba(tone, fade * 0.18 * glow);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(point.x, point.y);
          ctx.stroke();

          ctx.lineWidth = thickness;
          ctx.strokeStyle = rgba(tone, fade);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(point.x, point.y);
          ctx.stroke();

          px = point.x;
          py = point.y;
        }

        pointAt(shape, head, point);
        const reach = 12 + 22 * glow;
        const bloom = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, reach);
        bloom.addColorStop(0, rgba(WHITE, 0.5 * glow));
        bloom.addColorStop(0.25, rgba(headColor, 0.25 * glow));
        bloom.addColorStop(1, rgba(headColor, 0));
        ctx.fillStyle = bloom;
        ctx.fillRect(point.x - reach, point.y - reach, reach * 2, reach * 2);
      }

      if (state.visible) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !alive || !state.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    measure();
    const resizeObs = new ResizeObserver(measure);
    resizeObs.observe(root);

    const visObs = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      if (state.visible) wake();
    });
    visObs.observe(root);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObs.disconnect();
      visObs.disconnect();
    };
  }, [color, trailColor, duration, thickness, radius, trailLength, stars, glow]);

  return (
    <Component
      ref={rootRef}
      className={`${styles.starBorder} ${className}`.trim()}
      style={{ '--sb-radius': `${radius}px`, ...style }}
      {...rest}
    >
      <canvas ref={canvasRef} className={styles.light} aria-hidden="true" />
      {children}
    </Component>
  );
}
