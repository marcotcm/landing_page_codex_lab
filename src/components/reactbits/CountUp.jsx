import { animate, cubicBezier, useInView } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

const CELL = 1.2;
const STAGGER = 0.07;
const SLOT_STYLE = { display: 'inline-block', height: `${CELL}em`, lineHeight: `${CELL}em` };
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
};

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const clamp01 = (value) => Math.min(1, Math.max(0, value));
const mod10 = (value) => ((value % 10) + 10) % 10;

const EASINGS = {
  linear: (t) => t,
  easeOut: cubicBezier(0.22, 1, 0.36, 1),
};

const splitNumber = (value, digits) => {
  const fixed = Math.abs(value).toFixed(digits);
  const [int, frac = ''] = fixed.split('.');
  return { negative: value < 0 && Number(fixed) !== 0, int, frac };
};

const buildRoll = (a, b, spin, { places, separator }) => {
  const pa = splitNumber(a, places);
  const pb = splitNumber(b, places);
  const length = Math.max(pa.int.length, pb.int.length);
  const slots = [];
  const columns = [];
  if (pa.negative || pb.negative) slots.push({ char: '-' });

  const digitAt = (parts, place) => {
    if (place < 0) return Number(parts.frac[-place - 1]);
    const index = parts.int.length - 1 - place;
    return index >= 0 ? Number(parts.int[index]) : 0;
  };

  for (let place = length - 1; place >= -places; place--) {
    if (place === -1) slots.push({ char: '.' });
    const start = digitAt(pa, place);
    const end = digitAt(pb, place);
    const column = {
      slot: slots.length,
      index: columns.length,
      place,
      from: start,
      to: end,
    };
    slots.push(column);
    columns.push(column);
    if (separator && place > 0 && place % 3 === 0) slots.push({ char: separator });
  }

  const up = spin || b >= a;
  columns.forEach((column, index) => {
    const rank = columns.length - 1 - index;
    const base = up ? mod10(column.to - column.from) : -mod10(column.from - column.to);
    const turns = spin
      ? Math.max(1, 2 - rank)
      : Math.min(Math.floor(Math.abs(b - a) / 10 ** (column.place + 1)), Math.max(0, 2 - rank));
    column.delta = base + (up ? 10 : -10) * turns;
  });

  return { slots, columns };
};

export default function CountUp({
  to,
  from = 0,
  delay = 0,
  duration = 1.4,
  className = '',
  style,
  separator = '',
  prefix = '',
  suffix = '',
  mode = 'roll',
  decimals = 0,
  replayOnHover = true,
}) {
  const ref = useRef(null);
  const textRef = useRef(null);
  const slotRefs = useRef([]);
  const valueRef = useRef(from);
  const startedRef = useRef(false);
  const runningRef = useRef(false);
  const [play, setPlay] = useState(null);
  const isInView = useInView(ref, { once: true, margin: '0px' });

  const formatValue = useCallback(
    (latest) => {
      const parts = splitNumber(latest, decimals);
      const grouped = separator
        ? parts.int.replace(/\B(?=(\d{3})+(?!\d))/g, separator)
        : parts.int;
      return `${prefix}${parts.negative ? '-' : ''}${grouped}${
        parts.frac ? `.${parts.frac}` : ''
      }${suffix}`;
    },
    [decimals, separator, prefix, suffix]
  );

  const model = useMemo(() => {
    if (mode !== 'roll') return null;
    const a = play ? play.from : from;
    const b = play ? play.to : to;
    return buildRoll(a, b, !!play?.spin, { places: decimals, separator });
  }, [mode, play, from, to, decimals, separator]);

  const latestRef = useRef(null);
  useIsoLayoutEffect(() => {
    latestRef.current = { formatValue, model, mode, duration: Math.max(0.2, duration), delay };
  });

  useEffect(() => {
    if (!isInView) return;
    startedRef.current = true;
    setPlay((prev) => ({
      id: (prev?.id || 0) + 1,
      from: valueRef.current,
      to,
      spin: false,
      wait: true,
    }));
  }, [isInView, to]);

  useEffect(() => {
    if (!play) return undefined;
    const live = latestRef.current;
    const ease = EASINGS.easeOut;
    const total = live.duration;
    let render;

    if (live.mode === 'roll' && live.model) {
      const { columns: layout } = live.model;
      const stagger = layout.length > 1 ? Math.min(STAGGER, (total * 0.35) / (layout.length - 1)) : 0;
      const span = Math.max(0.001, total - stagger * (layout.length - 1));
      const columns = layout.map((column) => {
        const box = slotRefs.current[column.slot];
        const strip = box?.firstChild;
        return {
          ...column,
          strip,
          cells: strip ? Array.from(strip.childNodes, (n) => n.firstChild) : [],
          base: Math.floor(column.from),
        };
      });

      render = (t) => {
        columns.forEach((column, index) => {
          if (!column.strip) return;
          const u = clamp01((t - index * stagger) / span);
          const pos = column.from + column.delta * ease(u);
          const base = Math.floor(pos);
          if (base !== column.base) {
            column.base = base;
            column.cells.forEach((node, offset) => {
              if (node) node.nodeValue = String(mod10(base + offset - 1));
            });
          }
          column.strip.style.transform = `translate3d(0, ${(-(1 + pos - base) * CELL).toFixed(4)}em, 0)`;
        });
        valueRef.current = play.from + (play.to - play.from) * ease(clamp01(t / total));
      };
    } else {
      render = (t) => {
        const val = play.from + (play.to - play.from) * ease(clamp01(t / total));
        valueRef.current = val;
        if (textRef.current) textRef.current.textContent = latestRef.current.formatValue(val);
      };
    }

    runningRef.current = true;
    const finish = () => {
      render(total);
      valueRef.current = play.to;
      runningRef.current = false;
    };

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return undefined;
    }

    const controls = animate(0, total, {
      duration: total,
      delay: play.wait ? live.delay : 0,
      ease: 'linear',
      onUpdate: render,
      onComplete: finish,
    });

    return () => {
      controls.stop();
      runningRef.current = false;
    };
  }, [play]);

  const replay = (e) => {
    if (e.pointerType === 'touch' || !replayOnHover || runningRef.current || !startedRef.current) return;
    setPlay((prev) => ({
      id: (prev?.id || 0) + 1,
      from: valueRef.current,
      to: valueRef.current,
      spin: true,
    }));
  };

  return (
    <span
      className={className}
      ref={ref}
      style={{ fontVariantNumeric: 'tabular-nums', ...style }}
      onPointerEnter={replayOnHover ? replay : undefined}
    >
      {model ? (
        <>
          <span
            key={`roll-${play?.id || 0}`}
            aria-hidden="true"
            style={{ display: 'inline-flex', whiteSpace: 'pre', userSelect: 'none' }}
          >
            {prefix && <span style={SLOT_STYLE}>{prefix}</span>}
            {model.slots.map((slot, index) => {
              if (slot.char !== undefined) {
                return (
                  <span key={index} style={SLOT_STYLE}>
                    {slot.char}
                  </span>
                );
              }
              return (
                <span
                  key={index}
                  ref={(node) => {
                    slotRefs.current[index] = node;
                  }}
                  style={{ ...SLOT_STYLE, position: 'relative', overflow: 'hidden' }}
                >
                  <span
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      transform: `translate3d(0, ${-CELL}em, 0)`,
                      willChange: 'transform',
                    }}
                  >
                    {[-1, 0, 1, 2].map((offset) => (
                      <span key={offset} style={{ height: `${CELL}em` }}>
                        {mod10(slot.from + offset)}
                      </span>
                    ))}
                  </span>
                </span>
              );
            })}
            {suffix && <span style={SLOT_STYLE}>{suffix}</span>}
          </span>
          <span style={SR_ONLY}>{formatValue(to)}</span>
        </>
      ) : (
        <span ref={textRef}>{formatValue(from)}</span>
      )}
    </span>
  );
}
