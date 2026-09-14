// src/lib/maintenanceBus.js
//
// Permet à axios (en dehors de l'arbre React) de prévenir le composant
// MaintenanceGate qu'une réponse 503 « maintenance » vient d'être reçue,
// même si l'utilisateur était déjà en train d'utiliser le site (public ou
// back-office) quand la maintenance a été activée sur le serveur.

const listeners = new Set();

export const maintenanceBus = {
  subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },
  trigger(message) {
    listeners.forEach((callback) => callback(message));
  },
};