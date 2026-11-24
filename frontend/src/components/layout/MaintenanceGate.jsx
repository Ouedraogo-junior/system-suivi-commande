// src/components/layout/MaintenanceGate.jsx
import { useEffect, useState } from 'react';
import api from '../../lib/axios';
import { maintenanceBus } from '../../lib/maintenanceBus';
import MaintenancePage from '../../pages/MaintenancePage';
import { readOnlyBus } from '../../lib/readOnly';
import { ReadOnlyProvider } from '../../context/ReadOnlyContext';

/**
 * Vérifie l'état de maintenance AVANT de monter le reste de l'application
 * (routes publiques, login, dashboard agent, admin — tout est concerné).
 *
 * - Au premier chargement : interroge /status. Si le backend répond 503
 *   avec { maintenance: true }, seule <MaintenancePage /> est rendue, rien
 *   d'autre n'est monté (donc aucune requête, aucune navigation possible).
 * - Pendant la session : si une requête quelconque (login, dashboard, etc.)
 *   reçoit un 503 « maintenance » — par exemple si la maintenance est activée
 *   pendant que quelqu'un utilise déjà le site — on bascule immédiatement
 *   sur la page de maintenance, sans attendre un rechargement.
 * - Mode lecture seule (/status renvoie read_only: true) : l'application est
 *   affichée normalement, enveloppée dans <ReadOnlyProvider> qui ajoute un
 *   bandeau « mode consultation » et une notification à chaque action refusée.
 */
export function MaintenanceGate({ children }) {
  const [checking, setChecking] = useState(true);
  const [maintenance, setMaintenance] = useState(null); // { message } | null

  useEffect(() => {
    const unsubscribe = maintenanceBus.subscribe((message) => {
      setMaintenance({ message });
    });

    api
      .get('/status')
      .then(({ data }) => {
        // Mode lecture seule : le site reste affiché, seules les actions
        // sont bloquées (bandeau + notification gérés par ReadOnlyProvider).
        readOnlyBus.set(Boolean(data?.read_only), data?.message);
      })
      .catch((error) => {
        if (error.response?.status === 503 && error.response?.data?.maintenance) {
          setMaintenance({ message: error.response.data.message });
        }
        // Toute autre erreur (réseau, backend down pour une autre raison)
        // ne doit pas empêcher l'affichage normal du site.
      })
      .finally(() => setChecking(false));

    return unsubscribe;
  }, []);

  if (checking) {
    return <div style={{ minHeight: '100vh', background: 'var(--cream)' }} />;
  }

  if (maintenance) {
    return <MaintenancePage message={maintenance.message} />;
  }

  return <ReadOnlyProvider>{children}</ReadOnlyProvider>;
}