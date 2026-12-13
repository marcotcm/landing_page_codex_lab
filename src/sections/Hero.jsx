import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowDownRight, FiShield, FiWifiOff, FiLayers } from 'react-icons/fi';
import workspaceBg from '../assets/images/imagen de escritorio.jpg';
import dashboardImg from '../assets/images/imagen dashboard.jpg';
import { HERO_DATA, getWhatsAppLink } from '../data/landingData';
import MagneticButton from '../components/ui/MagneticButton';
import RotatingText from '../components/reactbits/RotatingText';
import ShinyText from '../components/reactbits/ShinyText';
import DecryptedText from '../components/reactbits/DecryptedText';
import TiltedCard from '../components/reactbits/TiltedCard';
import StarBorder from '../components/reactbits/StarBorder';
import styles from './Hero.module.css';

const ROTATING_PAINS = [
  'desorden operativo',
  'caos en Excel',
  'trabajo repetitivo',
  'retraso en caja',
];

export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const mockupY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const chipLeftY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const chipRightY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  return (
    <section id="inicio" ref={sectionRef} className={styles.hero}>
      {/* Parallax tinted background photo */}
      <motion.div className={styles.bgMedia} style={{ y: bgY }} aria-hidden="true">
        <img
          src={workspaceBg}
          alt=""
          decoding="async"
          className={styles.bgImage}
        />
        <div className={styles.bgOverlay} />
      </motion.div>

      <div className={styles.gridPattern} aria-hidden="true" />
      <div className={styles.ambientGlow} aria-hidden="true" />

      <div className={`container ${styles.grid}`}>
        {/* Left copy */}
        <motion.div
          className={styles.copy}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <StarBorder
            as="div"
            color="#00d4ff"
            trailColor="#8b5cf6"
            radius={999}
            duration={5.5}
            stars={1}
            thickness={1.2}
          >
            <span className="eyebrow">
              <span className="eyebrowDot" />
              <ShinyText text={HERO_DATA.badge} speed={3.2} />
            </span>
          </StarBorder>

          <h1 className={styles.headline}>
            Software a la medida que elimina el{' '}
            <RotatingText
              texts={ROTATING_PAINS}
              rotationInterval={2900}
              staggerDuration={0.018}
              splitBy="characters"
              effect="slide"
              highlight
              pauseOnHover
              mainClassName={styles.rotatingPill}
            />{' '}
            de tu negocio.
          </h1>

          <p className={styles.subtitle}>{HERO_DATA.subtitle}</p>

          <div className={styles.ctaRow}>
            <MagneticButton
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
            >
              <FaWhatsapp className={styles.waIcon} />
              <span>{HERO_DATA.ctaLabel}</span>
            </MagneticButton>

            <MagneticButton href="#soluciones" variant="secondary">
              <span>Ver Soluciones</span>
              <FiArrowDownRight />
            </MagneticButton>
          </div>

          <p className={styles.microText}>
            <FiShield className={styles.microIcon} />
            <span>{HERO_DATA.microText}</span>
          </p>

          <div className={styles.telemetryRow}>
            {HERO_DATA.telemetryChips.map((chip) => (
              <div key={chip.label} className={styles.telemetryChip}>
                <span className={styles.chipLabel}>{chip.label}</span>
                <span className={styles.chipValue}>{chip.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right 3D TiltedCard + scroll-reactive dashboard showcase */}
        <div className={styles.visualWrap}>
          <motion.div
            style={{ y: mockupY }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltedCard
              captionText="Panel Operativo · Codex Lab"
              rotateAmplitude={9}
              scaleOnHover={1.02}
              radius={28}
              glare={0.4}
              glareColor="0, 212, 255"
              bodyClassName={styles.mockupStage}
            >
              <div className={styles.frameHeader}>
                <div className={styles.windowDots}>
                  <span />
                  <span />
                  <span />
                </div>
                <span className={styles.frameTitle}>
                  <DecryptedText
                    text="codex-os // panel-operativo.local"
                    animateOn="inViewHover"
                    speed={28}
                  />
                </span>
                <span className={styles.liveBadge}>
                  <span className={styles.liveDot} /> ACTIVO
                </span>
              </div>

              <div className={styles.imageBox}>
                <img
                  src={dashboardImg}
                  alt="Panel de control y dashboard operativo diseñado por Codex Lab"
                  decoding="async"
                  className={styles.dashboardImg}
                />
                <div className={styles.imageTint} />
              </div>

              <motion.div className={styles.floatCardLeft} style={{ y: chipLeftY }}>
                <div className={styles.floatIcon}>
                  <FiWifiOff />
                </div>
                <div>
                  <span className={styles.floatTitle}>Modo Offline</span>
                  <span className={styles.floatSub}>Sincronización automática</span>
                </div>
              </motion.div>

              <motion.div className={styles.floatCardRight} style={{ y: chipRightY }}>
                <div className={styles.floatIcon}>
                  <FiLayers />
                </div>
                <div>
                  <span className={styles.floatTitle}>Multimoneda</span>
                  <span className={styles.floatSub}>USD · Bs · Tasa del día</span>
                </div>
              </motion.div>
            </TiltedCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
