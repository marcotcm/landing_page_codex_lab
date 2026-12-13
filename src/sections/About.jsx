import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { FiXCircle, FiCheckCircle } from 'react-icons/fi';
import meetingImg from '../assets/images/imagen trabjanado y hanalndo en cafe.jpg';
import logoImg from '../assets/images/logo codex lab.jpeg';
import { ABOUT_DATA } from '../data/landingData';
import BlurText from '../components/reactbits/BlurText';
import DecryptedText from '../components/reactbits/DecryptedText';
import CountUp from '../components/reactbits/CountUp';
import styles from './About.module.css';

const METRICS = [
  { to: 15, suffix: ' min', label: 'Diagnóstico gratuito', accent: 'amber' },
  { to: 100, suffix: '%', label: 'Adaptado a tu flujo', accent: 'cyan' },
  { to: 24, suffix: '/7', label: 'Operación offline', accent: 'emerald' },
  { to: 0, prefix: '$', label: 'Licencias abusivas', accent: 'violet' },
];

export default function About() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const imgY = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const badgeY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <section id="nosotros" ref={sectionRef} className={styles.section}>
      <div className="container">
        <div className={styles.grid}>
          {/* Photo with GPU parallax & natural vignette */}
          <div className={styles.mediaCol}>
            <motion.div
              className={styles.photoFrame}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.img
                src={meetingImg}
                alt="Consultoría cercana de Codex Lab analizando procesos de negocio"
                loading="lazy"
                decoding="async"
                className={styles.photo}
                style={{ y: imgY }}
              />
              <div className={styles.photoVeil} />
            </motion.div>

            <motion.div className={styles.emblemCard} style={{ y: badgeY }}>
              <img
                src={logoImg}
                alt="Codex Lab"
                width="44"
                height="44"
                loading="lazy"
                decoding="async"
                className={styles.emblemLogo}
              />
              <div>
                <span className={styles.emblemTitle}>Consultoría Directa</span>
                <span className={styles.emblemSub}>Sin intermediarios · Maracaibo</span>
              </div>
            </motion.div>
          </div>

          {/* Copy + Before/After comparison */}
          <motion.div
            className={styles.contentCol}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="eyebrow">
              <span className="eyebrowDot" />
              <DecryptedText text={ABOUT_DATA.eyebrow} animateOn="inViewHover" />
            </span>

            <BlurText
              as="h2"
              text={ABOUT_DATA.title}
              className={styles.title}
              delay={48}
              stepDuration={0.28}
            />

            <p className={styles.paragraph}>{ABOUT_DATA.paragraph}</p>

            <div className={styles.compareGrid}>
              <div className={`${styles.compareCard} ${styles.beforeCard}`}>
                <h3 className={styles.compareTitle}>
                  <FiXCircle className={styles.iconBefore} />
                  {ABOUT_DATA.beforeAfter.beforeTitle}
                </h3>
                <ul className={styles.compareList}>
                  {ABOUT_DATA.beforeAfter.beforeItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className={`${styles.compareCard} ${styles.afterCard}`}>
                <h3 className={styles.compareTitle}>
                  <FiCheckCircle className={styles.iconAfter} />
                  {ABOUT_DATA.beforeAfter.afterTitle}
                </h3>
                <ul className={styles.compareList}>
                  {ABOUT_DATA.beforeAfter.afterItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        {/* React Bits CountUp Odometer Metrics Strip */}
        <div className={styles.metricsStrip}>
          {METRICS.map((m) => (
            <div key={m.label} className={`${styles.metricItem} ${styles[m.accent]}`}>
              <CountUp
                to={m.to}
                prefix={m.prefix || ''}
                suffix={m.suffix || ''}
                mode="roll"
                duration={1.35}
                replayOnHover
                className={styles.metricNumber}
              />
              <span className={styles.metricLabel}>{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
