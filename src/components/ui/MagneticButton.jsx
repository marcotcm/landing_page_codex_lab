import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import styles from './MagneticButton.module.css';

export default function MagneticButton({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  target,
  rel,
}) {
  const ref = useRef(null);
  const rectRef = useRef(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.35 });

  const handlePointerEnter = (e) => {
    if (e.pointerType === 'touch') return;
    if (ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === 'touch') return;
    const rect = rectRef.current;
    if (!rect) return;
    rawX.set((e.clientX - rect.left - rect.width / 2) * 0.18);
    rawY.set((e.clientY - rect.top - rect.height / 2) * 0.18);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    rectRef.current = null;
  };

  const Component = href ? motion.a : motion.button;

  return (
    <Component
      ref={ref}
      href={href}
      target={target}
      rel={rel}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x, y }}
      whileTap={{ scale: 0.97 }}
      className={`${styles.button} ${styles[variant]} ${className}`}
    >
      <span className={styles.sheen} aria-hidden="true" />
      <span className={styles.content}>{children}</span>
    </Component>
  );
}

