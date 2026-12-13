import { FaWhatsapp, FaInstagram } from 'react-icons/fa';
import { FiMapPin, FiMail } from 'react-icons/fi';
import logoImg from '../../assets/images/logo codex lab.jpeg';
import { CONTACT, NAV_LINKS, getWhatsAppLink } from '../../data/landingData';
import styles from './Footer.module.css';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.grid}>
          <div className={styles.brandCol}>
            <div className={styles.brandRow}>
              <img
                src={logoImg}
                alt="Codex Lab"
                width="52"
                height="52"
                loading="lazy"
                decoding="async"
                className={styles.logo}
              />
              <div>
                <span className={styles.brandName}>CODEX LAB</span>
                <p className={styles.location}>
                  <FiMapPin /> {CONTACT.city}
                </p>
              </div>
            </div>
            <p className={styles.tagline}>
              Consultora de desarrollo de software a la medida enfocada en eliminar el
              desorden operativo de negocios reales.
            </p>
          </div>

          <div className={styles.linksCol}>
            <h4 className={styles.colTitle}>Navegación</h4>
            <ul className={styles.linkList}>
              {NAV_LINKS.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className={styles.link}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.contactCol}>
            <h4 className={styles.colTitle}>Contacto Directo</h4>
            <div className={styles.contactItems}>
              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.contactLink} ${styles.waLink}`}
              >
                <FaWhatsapp className={styles.waIcon} />
                <span>{CONTACT.whatsappDisplay}</span>
              </a>

              <a
                href={CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactLink}
              >
                <FaInstagram className={styles.igIcon} />
                <span>Instagram · {CONTACT.instagramHandle}</span>
              </a>

              <div className={styles.contactLinkMuted}>
                <FiMail className={styles.contactIcon} />
                <span>{CONTACT.email || 'Correo corporativo (próximamente)'}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.bottom}>
          <span>
            © {year} {CONTACT.brand} · {CONTACT.city}
          </span>
          <span className={styles.mono}>Ingeniería enfocada en rentabilidad</span>
        </div>
      </div>
    </footer>
  );
}
