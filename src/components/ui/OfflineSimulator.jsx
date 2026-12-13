import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FiWifi,
  FiWifiOff,
  FiCheckCircle,
  FiClock,
  FiPlus,
  FiRefreshCw,
} from 'react-icons/fi';
import styles from './OfflineSimulator.module.css';

const INITIAL_MOVEMENTS = [
  { id: 'FAC-1041', client: 'Ferretería El Sol', usd: 145.0, synced: true },
  { id: 'FAC-1042', client: 'Distribuidora Zulia', usd: 320.5, synced: true },
];

const SAMPLE_CLIENTS = [
  'Repuestos La Limpia',
  'Comercial Bella Vista',
  'Taller Norte, C. A.',
  'Inversiones Lago Sur',
];

export default function OfflineSimulator() {
  const [isOffline, setIsOffline] = useState(false);
  const [rate, setRate] = useState(46.5);
  const [movements, setMovements] = useState(INITIAL_MOVEMENTS);
  const [counter, setCounter] = useState(1043);
  const [justSynced, setJustSynced] = useState(false);

  const toggleConnection = () => {
    if (isOffline) {
      setIsOffline(false);
      const hasPending = movements.some((m) => !m.synced);
      if (hasPending) {
        setJustSynced(true);
        setTimeout(() => {
          setMovements((prev) => prev.map((m) => ({ ...m, synced: true })));
        }, 450);
        setTimeout(() => setJustSynced(false), 2400);
      }
    } else {
      setIsOffline(true);
    }
  };

  const addMovement = () => {
    const client = SAMPLE_CLIENTS[counter % SAMPLE_CLIENTS.length];
    const usd = Number((65 + ((counter * 37) % 240)).toFixed(2));
    const newItem = {
      id: `FAC-${counter}`,
      client,
      usd,
      synced: !isOffline,
    };
    setMovements((prev) => [newItem, ...prev.slice(0, 3)]);
    setCounter((c) => c + 1);
  };

  const pendingCount = movements.filter((m) => !m.synced).length;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <div>
          <span className={styles.kicker}>DEMO INTERACTIVA EN VIVO</span>
          <h3 className={styles.title}>Prueba el Modo Offline + Multimoneda</h3>
        </div>
        <button
          type="button"
          onClick={toggleConnection}
          className={`${styles.statusBtn} ${isOffline ? styles.offline : styles.online}`}
        >
          {isOffline ? <FiWifiOff /> : <FiWifi />}
          <span>{isOffline ? 'Sin Internet (Local)' : 'En Línea'}</span>
        </button>
      </div>

      <div className={styles.controls}>
        <div className={styles.rateBox}>
          <span className={styles.rateLabel}>Tasa del día (Bs/USD)</span>
          <div className={styles.rateActions}>
            <button
              type="button"
              onClick={() => setRate((r) => Number(Math.max(30, r - 0.5).toFixed(2)))}
              className={styles.rateStep}
              aria-label="Bajar tasa"
            >
              -
            </button>
            <span className={styles.rateValue}>{rate.toFixed(2)} Bs</span>
            <button
              type="button"
              onClick={() => setRate((r) => Number((r + 0.5).toFixed(2)))}
              className={styles.rateStep}
              aria-label="Subir tasa"
            >
              +
            </button>
          </div>
        </div>

        <button type="button" onClick={addMovement} className={styles.addBtn}>
          <FiPlus />
          <span>Registrar Venta</span>
        </button>
      </div>

      <div className={styles.banner}>
        {isOffline ? (
          <span className={styles.bannerWarn}>
            Corte simulado: sigues vendiendo en local. Cola pendiente: {pendingCount}
          </span>
        ) : justSynced ? (
          <span className={styles.bannerSync}>
            <FiRefreshCw className={styles.spin} /> Conexión recuperada · Datos sincronizados sin pérdidas
          </span>
        ) : (
          <span className={styles.bannerOk}>
            Haz clic en &laquo;En Línea&raquo; para simular una caída de internet y seguir operando.
          </span>
        )}
      </div>

      <div className={styles.list}>
        <AnimatePresence initial={false}>
          {movements.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className={styles.row}
            >
              <div className={styles.rowLeft}>
                <span className={styles.invoice}>{item.id}</span>
                <span className={styles.client}>{item.client}</span>
              </div>
              <div className={styles.rowRight}>
                <div className={styles.amounts}>
                  <span className={styles.usd}>${item.usd.toFixed(2)}</span>
                  <span className={styles.bs}>
                    {(item.usd * rate).toLocaleString('es-VE', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    Bs
                  </span>
                </div>
                <span
                  className={`${styles.syncTag} ${item.synced ? styles.synced : styles.queued}`}
                >
                  {item.synced ? <FiCheckCircle /> : <FiClock />}
                  {item.synced ? 'Nube' : 'Local'}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
