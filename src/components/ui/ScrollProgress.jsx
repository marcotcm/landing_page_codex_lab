import { motion, useScroll } from 'motion/react';
import styles from './ScrollProgress.module.css';

export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();

  return (
    <div className={styles.track} aria-hidden="true">
      <motion.div className={styles.bar} style={{ scaleX: scrollYProgress }} />
    </div>
  );
}

