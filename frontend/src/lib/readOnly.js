// src/lib/readOnly.js
//
// Mode « lecture seule » (consultation uniquement).
//
// Le backend refuse toute action (POST/PUT/PATCH/DELETE, sauf connexion et
// déconnexion) avec un code 423 { read_only: true, message }. Ce module :
//  - garde l'état courant (actif / message) en dehors de React,
//  - permet à axios de prévenir l'interface quand une action a été refusée
//    (pour afficher le bandeau + la notification, même si le mode a été
//    activé pendant que l'utilisateur naviguait déjà),
//  - fournit isReadOnlyError() pour que les pages n'affichent pas en plus
//    leur propre message d'erreur générique.

export const DEFAULT_READ_ONLY_MESSAGE =
  "Le site est temporairement en mode consultation : vous pouvez tout consulter, mais aucune action n'est possible pour le moment.";

const state = { enabled: false, message: DEFAULT_READ_ONLY_MESSAGE };
const listeners = new Set();

function emit(event) {
  listeners.forEach((callback) => callback({ ...state }, event));
}

export const readOnlyBus = {
  getState() {
    return { ...state };
  },
  subscribe(callback) {
    listeners.add(callback);
    return () => listeners.delete(callback);
  },
  /** Fixe l'état (ex. à partir de /status au chargement). */
  set(enabled, message) {
    state.enabled = Boolean(enabled);
    if (message) state.message = message;
    emit('state');
  },
  /** Une action vient d'être refusée : active le mode et notifie l'utilisateur. */
  blocked(message) {
    state.enabled = true;
    if (message) state.message = message;
    emit('blocked');
  },
};

/** true si l'erreur axios vient du refus « lecture seule » du backend. */
export function isReadOnlyError(error) {
  return Boolean(error?.isReadOnly) || error?.response?.status === 423;
}
