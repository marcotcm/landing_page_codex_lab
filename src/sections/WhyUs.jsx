import { motion } from 'motion/react';
import { FiWifiOff, FiDollarSign, FiUnlock, FiMessageSquare } from 'react-icons/fi';
import { WHY_US_DATA } from '../data/landingData';
import OfflineSimulator from '../components/ui/OfflineSimulator';
import BlurText from '../components/reactbits/BlurText';
import DecryptedText from '../components/reactbits/DecryptedText';
import styles from './WhyUs.module.css';

const ICONS = {
  offline: FiWifiOff,
  currency: FiDollarSign,
  unlock: FiUnlock,
  support: FiMessageSquare,
};

const ACCENT_CLASSES = ['accentAmber', 'accentEmerald', 'accentCyan', 'accentViolet'];

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -18 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function WhyUs() {
  return (
    <section id="diferenciadores" className={styles.section}>
      <div className="container">
        <div className={styles.layout}>
          <div className={styles.leftCol}>
            <div className={styles.header}>
              <span className="eyebrow">
                <span className="eyebrowDot" />
                <DecryptedText text={WHY_US_DATA.eyebrow} animateOn="inViewHover" />
              </span>
              <BlurText
                as="h2"
                text={WHY_US_DATA.title}
                className={styles.title}
                delay={45}
                stepDuration={0.28}
              />
              <p className={styles.subtitle}>{WHY_US_DATA.subtitle}</p>
            </div>

            <motion.div
              className={styles.list}
              variants={listVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.15 }}
            >
              {WHY_US_DATA.items.map((item, idx) => {
                const Icon = ICONS[item.icon];
                const accentClass = styles[ACCENT_CLASSES[idx % ACCENT_CLASSES.length]];
                return (
                  <motion.div key={item.id} variants={itemVariants}>
                    <div className={`${styles.itemCard} ${accentClass}`}>
                      <div className={styles.iconWrap}>
                        <Icon />
                      </div>
                      <div>
                        <h3 className={styles.itemTitle}>{item.title}</h3>
                        <p className={styles.itemDesc}>{item.description}</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          <motion.div
            className={styles.rightCol}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.stickyBox}>
              <OfflineSimulator />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

