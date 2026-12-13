import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FiPlus, FiMinus } from 'react-icons/fi';
import { FAQ_DATA } from '../data/landingData';
import BlurText from '../components/reactbits/BlurText';
import DecryptedText from '../components/reactbits/DecryptedText';
import styles from './Faq.module.css';

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="preguntas" className={styles.section}>
      <div className={`container ${styles.wrapper}`}>
        <div className={styles.header}>
          <span className="eyebrow">
            <span className="eyebrowDot" />
            <DecryptedText text={FAQ_DATA.eyebrow} animateOn="inViewHover" />
          </span>
          <BlurText
            as="h2"
            text={FAQ_DATA.title}
            className={styles.title}
            delay={45}
            stepDuration={0.28}
          />
        </div>

        <motion.div
          className={styles.list}
          variants={listVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
        >
          {FAQ_DATA.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <motion.div
                key={item.q}
                variants={itemVariants}
                className={`${styles.item} ${isOpen ? styles.open : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className={styles.trigger}
                  aria-expanded={isOpen}
                >
                  <span className={styles.question}>{item.q}</span>
                  <span className={styles.icon}>
                    {isOpen ? <FiMinus /> : <FiPlus />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className={styles.answerWrap}
                    >
                      <p className={styles.answer}>{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

