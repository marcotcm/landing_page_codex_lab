import { motion } from 'motion/react';
import { FiBarChart2, FiCode, FiCpu, FiSliders } from 'react-icons/fi';
import { SERVICES_DATA } from '../data/landingData';
import SpotlightCard from '../components/ui/SpotlightCard';
import BlurText from '../components/reactbits/BlurText';
import DecryptedText from '../components/reactbits/DecryptedText';
import GlareHover from '../components/reactbits/GlareHover';
import styles from './Services.module.css';

const ICONS = {
  analytics: FiBarChart2,
  code: FiCode,
  automation: FiSliders,
  ai: FiCpu,
};

const ACCENT_CLASSES = ['accentCyan', 'accentEmerald', 'accentAmber', 'accentViolet'];

const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Services() {
  return (
    <section id="servicios" className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <span className="eyebrow">
            <span className="eyebrowDot" />
            <DecryptedText text={SERVICES_DATA.eyebrow} animateOn="inViewHover" />
          </span>
          <BlurText
            as="h2"
            text={SERVICES_DATA.title}
            className={styles.title}
            delay={45}
            stepDuration={0.28}
          />
          <p className={styles.subtitle}>{SERVICES_DATA.subtitle}</p>
        </div>

        <motion.div
          className={styles.bento}
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
        >
          {SERVICES_DATA.items.map((item, idx) => {
            const Icon = ICONS[item.icon];
            const accentClass = styles[ACCENT_CLASSES[idx % ACCENT_CLASSES.length]];
            return (
              <motion.div
                key={item.id}
                className={`${styles.cardWrap} ${accentClass}`}
                variants={itemVariants}
              >
                <SpotlightCard className={styles.card}>
                  <GlareHover glareOpacity={0.18} variant="twin">
                    <div className={styles.cardBody}>
                      <div className={styles.cardTop}>
                        <div className={styles.iconBox}>
                          <Icon />
                        </div>
                        <span className={styles.code}>
                          <DecryptedText
                            text={`PILAR // ${item.code}`}
                            animateOn="inViewHover"
                            speed={30}
                          />
                        </span>
                      </div>

                      <h3 className={styles.cardTitle}>{item.title}</h3>
                      <p className={styles.cardDesc}>{item.description}</p>

                      <div className={styles.cardFooter}>
                        <span className={styles.tag}>{item.tag}</span>
                        <div className={styles.signalBars} aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                    </div>
                  </GlareHover>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

