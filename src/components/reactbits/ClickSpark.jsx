import { useEffect, useRef } from 'react';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

export default function ClickSpark({
  sparkColor = ['#00d4ff', '#25d366', '#a78bfa', '#fbbf24'],
  sparkSize = 11,
  sparkRadius = 26,
  sparkCount = 8,
  duration = 420,
  children,
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let sparks = [];
    let raf = 0;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const draw = (now) => {
      raf = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparks = sparks.filter((sp) => {
        const elapsed = now - sp.start;
        if (elapsed >= duration) return false;
        const p = clamp(elapsed / duration, 0, 1);
        const e = easeOut(p);
        const dist = sparkRadius * e;
        const len = sparkSize * (1 - p);
        const x1 = sp.x + Math.cos(sp.angle) * dist;
        const y1 = sp.y + Math.sin(sp.angle) * dist;
        const x2 = sp.x + Math.cos(sp.angle) * (dist + len);
        const y2 = sp.y + Math.sin(sp.angle) * (dist + len);

        ctx.strokeStyle = sp.color;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      ctx.globalAlpha = 1;
      if (sparks.length > 0) {
        raf = requestAnimationFrame(draw);
      }
    };

    const handlePointerDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const colors = Array.isArray(sparkColor) ? sparkColor : [sparkColor];
      const now = performance.now();
      const offset = Math.random() * Math.PI;
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          angle: offset + (Math.PI * 2 * i) / sparkCount,
          color: colors[i % colors.length],
          start: now,
        });
      }
      if (!raf) raf = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', syncSize, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [sparkColor, sparkSize, sparkRadius, sparkCount, duration]);

  return (
    <div ref={rootRef} style={{ position: 'relative' }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 99,
        }}
      />
    </div>
  );
}
