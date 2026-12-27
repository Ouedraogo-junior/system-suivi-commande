// src/context/ReadOnlyContext.jsx
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { readOnlyBus } from '../lib/readOnly';
// import styles from './ReadOnly.module.css'; // désactivé : plus de bandeau ni de notification

const ReadOnlyContext = createContext({
  readOnly: false,
  message: '',
  notifyBlocked: () => {},
});

/**
 * Fournit l'état « lecture seule » à toute l'application.
 *
 * Le bandeau en haut de page et la notification « Action impossible » sont
 * DÉSACTIVÉS (mis en commentaire ci-dessous) : aucun message n'est affiché.
 * Le backend continue de refuser les actions d'écriture en mode lecture seule.
 */
export function ReadOnlyProvider({ children }) {
  const [state, setState] = useState(readOnlyBus.getState());
  // const [toast, setToast] = useState(null);
  // const timer = useRef(null);

  // const showToast = useCallback((message) => {
  //   setToast(message);
  //   clearTimeout(timer.current);
  //   timer.current = setTimeout(() => setToast(null), 5000);
  // }, []);

  useEffect(() => {
    const unsubscribe = readOnlyBus.subscribe((next) => {
      setState(next);
      // if (event === 'blocked') showToast(next.message);
    });
    return () => {
      unsubscribe();
      // clearTimeout(timer.current);
    };
  }, []);

  const notifyBlocked = useCallback(() => {
    readOnlyBus.blocked();
  }, []);

  return (
    <ReadOnlyContext.Provider value={{ readOnly: state.enabled, message: state.message, notifyBlocked }}>
      {/* {state.enabled && (
        <div className={styles.banner} role="status">
          <span className={styles.badge}>Mode consultation</span>
          <span className={styles.bannerText}>{state.message}</span>
        </div>
      )} */}

      {children}

      {/* {toast && (
        <div className={styles.toast} role="alert" onClick={() => setToast(null)}>
          <strong className={styles.toastTitle}>Action impossible</strong>
          <span>{toast}</span>
        </div>
      )} */}
    </ReadOnlyContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReadOnly() {
  return useContext(ReadOnlyContext);
}