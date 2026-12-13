import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { FaWhatsapp } from 'react-icons/fa';
import { FINAL_CTA_DATA, getWhatsAppLink } from '../data/landingData';
import MagneticButton from '../components/ui/MagneticButton';
import StarBorder from '../components/reactbits/StarBorder';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import styles from './FinalCta.module.css';

export default function FinalCta() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [24, 0]);

  return (
    <section ref={ref} className={styles.section}>
      <div className="container">
        <motion.div style={{ scale, y }} className={styles.motionWrap}>
          <StarBorder
            as="div"
            color="#25d366"
            trailColor="#00d4ff"
            radius={30}
            duration={7.5}
            stars={2}
            thickness={1.6}
          >
            <div className={styles.card}>
              <div className={styles.glow} aria-hidden="true" />

              <span className="eyebrow">
                <span className="eyebrowDot" />
                <ShinyText text={FINAL_CTA_DATA.eyebrow} speed={2.8} />
              </span>

              <BlurText
                as="h2"
                text={FINAL_CTA_DATA.title}
                effect="focus"
                className={styles.title}
                delay={42}
                stepDuration={0.28}
              />

              <p className={styles.text}>{FINAL_CTA_DATA.text}</p>

              <div className={styles.ctaWrap}>
                <MagneticButton
                  href={getWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="whatsapp"
                >
                  <FaWhatsapp className={styles.waIcon} />
                  <span>{FINAL_CTA_DATA.ctaLabel}</span>
                </MagneticButton>
              </div>

              <p className={styles.micro}>{FINAL_CTA_DATA.microText}</p>
            </div>
          </StarBorder>
        </motion.div>
      </div>
    </section>
  );
}

