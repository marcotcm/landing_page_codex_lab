import { useRef, useState } from 'react';
import { useScroll, useMotionValueEvent } from 'motion/react';
import { FaWhatsapp } from 'react-icons/fa';
import { getWhatsAppLink } from '../../data/landingData';
import styles from './WhatsAppFloat.module.css';

export default function WhatsAppFloat() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 420;
    if (next !== visibleRef.current) {
      visibleRef.current = next;
      setVisible(next);
    }
  });

  return (
    <a
      href={getWhatsAppLink()}
      target="_blank"
      rel="noopener noreferrer"
      className={`${styles.floatBtn} ${visible ? styles.visible : ''}`}
      aria-label="Solicitar diagnóstico por WhatsApp"
      tabIndex={visible ? 0 : -1}
    >
      <FaWhatsapp className={styles.icon} />
      <span className={styles.label}>Diagnóstico Gratis</span>
    </a>
  );
}
