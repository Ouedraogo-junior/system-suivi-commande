// src/context/ReadOnlyContext.jsx
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { readOnlyBus } from '../../../fichiers-modifies/frontend/src/lib/readOnly';
import styles from './ReadOnly.module.css';

const ReadOnlyContext = createContext({
  readOnly: false,
  message: '',
  notifyBlocked: () => {},
});

/**
 * Fournit l'état « lecture seule » à toute l'application et affiche :
 *  - un bandeau permanent en haut de chaque page (public, agent, admin),
 *  - une notification à chaque action refusée.
 */
export function ReadOnlyProvider({ children }) {
  const [state, setState] = useState(readOnlyBus.getState());
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 5000);
  }, []);

  useEffect(() => {
    const unsubscribe = readOnlyBus.subscribe((next, event) => {
      setState(next);
      if (event === 'blocked') showToast(next.message);
    });
    return () => {
      unsubscribe();
      clearTimeout(timer.current);
    };
  }, [showToast]);

  // Pour les actions qui ne passent pas par l'API (ex. formulaire de contact
  // public qui ouvre WhatsApp) : à appeler à la place de l'action.
  const notifyBlocked = useCallback(() => {
    readOnlyBus.blocked();
  }, []);

  return (
    <ReadOnlyContext.Provider value={{ readOnly: state.enabled, message: state.message, notifyBlocked }}>
      {state.enabled && (
        <div className={styles.banner} role="status">
          <span className={styles.badge}>Mode consultation</span>
          <span className={styles.bannerText}>{state.message}</span>
        </div>
      )}

      {children}

      {toast && (
        <div className={styles.toast} role="alert" onClick={() => setToast(null)}>
          <strong className={styles.toastTitle}>Action impossible</strong>
          <span>{toast}</span>
        </div>
      )}
    </ReadOnlyContext.Provider>
  );
}

export function useReadOnly() {
  return useContext(ReadOnlyContext);
}
