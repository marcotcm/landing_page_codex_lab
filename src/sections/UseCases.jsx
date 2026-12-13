import { motion } from 'motion/react';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowUpRight, FiCheck, FiPackage, FiTool } from 'react-icons/fi';
import dashboardImg from '../assets/images/imagen dashboard.jpg';
import { USE_CASES_DATA, getWhatsAppLink } from '../data/landingData';
import SpotlightCard from '../components/ui/SpotlightCard';
import BlurText from '../components/reactbits/BlurText';
import DecryptedText from '../components/reactbits/DecryptedText';
import GlareHover from '../components/reactbits/GlareHover';
import styles from './UseCases.module.css';

const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.44, ease: [0.22, 1, 0.36, 1] },
  },
};

function CasePreview({ type }) {
  if (type === 'dashboard') {
    return (
      <GlareHover glareOpacity={0.26} variant="twin" className={styles.previewGlare}>
        <div className={styles.photoPreview}>
          <img
            src={dashboardImg}
            alt="Dashboard gerencial de ventas y cierre de caja"
            loading="lazy"
            decoding="async"
            className={styles.previewImg}
          />
          <div className={styles.previewOverlay} />
        </div>
      </GlareHover>
    );
  }

  if (type === 'inventory') {
    return (
      <GlareHover glareOpacity={0.22} variant="twin" className={styles.previewGlare}>
        <div className={styles.uiPreview}>
          <div className={styles.uiHeader}>
            <FiPackage className={styles.uiIcon} />
            <span>INVENTARIO Y CXC · MULTIMONEDA</span>
          </div>
          <div className={styles.uiRows}>
            <div className={styles.uiRow}>
              <span>Bomba 1 HP · Depósito A</span>
              <span className={styles.uiBadgeOk}>48 und.</span>
            </div>
            <div className={styles.uiRow}>
              <span>Cable #12 THHN (rollo)</span>
              <span className={styles.uiBadgeWarn}>Stock bajo: 4</span>
            </div>
            <div className={styles.uiRow}>
              <span>CxC Distribuidora Norte</span>
              <span className={styles.uiMono}>$1.240 · 57.660 Bs</span>
            </div>
          </div>
        </div>
      </GlareHover>
    );
  }

  return (
    <GlareHover glareOpacity={0.22} variant="twin" className={styles.previewGlare}>
      <div className={styles.uiPreview}>
        <div className={styles.uiHeader}>
          <FiTool className={styles.uiIcon} />
          <span>ÓRDENES DE TRABAJO · EN VIVO</span>
        </div>
        <div className={styles.uiRows}>
          <div className={styles.uiRow}>
            <span>OT-208 · Mantenimiento de compresor</span>
            <span className={styles.uiBadgeCyan}>En curso</span>
          </div>
          <div className={styles.uiRow}>
            <span>COT-419 · Instalación de tablero</span>
            <span className={styles.uiBadgeOk}>Aprobada</span>
          </div>
          <div className={styles.uiRow}>
            <span>Técnico asignado: R. Méndez</span>
            <span className={styles.uiMono}>Entrega hoy</span>
          </div>
        </div>
      </div>
    </GlareHover>
  );
}

export default function UseCases() {
  return (
    <section id="soluciones" className={styles.section}>
      <div className="container">
        <div className={styles.header}>
          <span className="eyebrow">
            <span className="eyebrowDot" />
            <DecryptedText text={USE_CASES_DATA.eyebrow} animateOn="inViewHover" />
          </span>
          <BlurText
            as="h2"
            text={USE_CASES_DATA.title}
            className={styles.title}
            delay={45}
            stepDuration={0.28}
          />
          <p className={styles.subtitle}>{USE_CASES_DATA.subtitle}</p>
        </div>

        <motion.div
          className={styles.grid}
          variants={gridVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.15 }}
        >
          {USE_CASES_DATA.cases.map((item) => (
            <motion.div key={item.id} variants={cardVariants} className={styles.cardOuter}>
              <SpotlightCard className={styles.card}>
                <div className={styles.cardInner}>
                  <CasePreview type={item.previewType} />

                  <div className={styles.cardContent}>
                    <span className={styles.sector}>{item.sector}</span>
                    <h3 className={styles.cardTitle}>{item.title}</h3>
                    <p className={styles.cardDesc}>{item.description}</p>

                    <ul className={styles.metrics}>
                      {item.metrics.map((m) => (
                        <li key={m}>
                          <FiCheck className={styles.checkIcon} />
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href={getWhatsAppLink(item.whatsappMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.caseCta}
                    >
                      <FaWhatsapp />
                      <span>Cotizar solución similar</span>
                      <FiArrowUpRight className={styles.arrow} />
                    </a>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
