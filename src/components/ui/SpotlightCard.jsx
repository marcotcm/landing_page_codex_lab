import { useRef } from 'react';
import styles from './SpotlightCard.module.css';

export default function SpotlightCard({ children, className = '' }) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const rectRef = useRef(null);
  const rafRef = useRef(0);

  const handleEnter = (e) => {
    if (e.pointerType === 'touch') return;
    if (cardRef.current) {
      rectRef.current = cardRef.current.getBoundingClientRect();
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = '1';
    }
  };

  const handleMove = (e) => {
    if (e.pointerType === 'touch' || !rectRef.current || !glowRef.current) return;
    const x = e.clientX - rectRef.current.left;
    const y = e.clientY - rectRef.current.top;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }
    });
  };

  const handleLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (glowRef.current) {
      glowRef.current.style.opacity = '0';
    }
    rectRef.current = null;
  };

  return (
    <div
      ref={cardRef}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`${styles.card} ${className}`}
    >
      <div ref={glowRef} className={styles.glow} aria-hidden="true" />
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
