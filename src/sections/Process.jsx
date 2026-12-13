import { useRef } from 'react';
import { motion, useScroll } from 'motion/react';
import { PROCESS_DATA } from '../data/landingData';
import BlurText from '../components/reactbits/BlurText';
import DecryptedText from '../components/reactbits/DecryptedText';
import GlareHover from '../components/reactbits/GlareHover';
import styles from './Process.module.css';

const stepsVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const stepItemVariants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Process() {
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 65%'],
  });

  return (
    <section id="proceso" className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <span className="eyebrow">
            <span className="eyebrowDot" />
            <DecryptedText text={PROCESS_DATA.eyebrow} animateOn="inViewHover" />
          </span>
          <BlurText
            as="h2"
            text={PROCESS_DATA.title}
            className={styles.title}
            delay={45}
            stepDuration={0.28}
          />
          <p className={styles.subtitle}>{PROCESS_DATA.subtitle}</p>
        </div>

        <div ref={timelineRef} className={styles.timeline}>
          <div className={styles.rail} aria-hidden="true">
            <motion.div className={styles.railFill} style={{ scaleY: scrollYProgress }} />
          </div>

          <motion.div
            className={styles.steps}
            variants={stepsVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, amount: 0.12 }}
          >
            {PROCESS_DATA.steps.map((step) => (
              <motion.article
                key={step.number}
                className={styles.stepRow}
                variants={stepItemVariants}
              >
                <div className={styles.nodeCol}>
                  <div className={styles.node}>
                    <span>{step.number}</span>
                  </div>
                </div>

                <div className={styles.card}>
                  <GlareHover glareOpacity={0.16} variant="streak">
                    <div className={styles.cardPad}>
                      <div className={styles.cardTop}>
                        <span className={styles.stepLabel}>
                          <DecryptedText
                            text={`FASE ${step.number}`}
                            animateOn="inViewHover"
                            speed={30}
                          />
                        </span>
                        <span className={styles.deliverable}>{step.deliverable}</span>
                      </div>
                      <h3 className={styles.stepTitle}>{step.title}</h3>
                      <p className={styles.stepDesc}>{step.description}</p>
                    </div>
                  </GlareHover>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

