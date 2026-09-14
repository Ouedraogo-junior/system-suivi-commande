// src/pages/MaintenancePage.jsx
import styles from './MaintenancePage.module.css';
// import logoIcon from '../assets/logo-icon.png';

export default function MaintenancePage({ message }) {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* <img src={logoIcon} alt="Logo" className={styles.logo} /> */}
        <div className={styles.badge}>Maintenance en cours</div>
        <h1 className={styles.title}>Site temporairement indisponible</h1>
        <p className={styles.text}>
          {message ||
            "Le site est actuellement en maintenance. Aucune opération (site public ou espace agent/admin) n'est possible pour le moment."}
        </p>
        <p className={styles.subtext}>
          Merci de votre patience, nous serons de retour très prochainement.
        </p>
      </div>
    </div>
  );
}