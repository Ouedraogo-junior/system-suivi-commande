// src/lib/axios.js
import axios from 'axios';
import { maintenanceBus } from './maintenanceBus';
import { readOnlyBus } from './readOnly';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Injecter le token automatiquement sur chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Rediriger vers /login si token expiré ou invalide
const WRITE_METHODS = ['post', 'put', 'patch', 'delete'];
const AUTH_PATHS = ['/auth/login', '/auth/logout'];

api.interceptors.response.use(
  (response) => {
    // Une action (hors connexion/déconnexion) a abouti : le mode lecture
    // seule a donc été désactivé côté serveur entre-temps → on retire le bandeau.
    const method = response.config?.method?.toLowerCase();
    const url = response.config?.url ?? '';
    if (
      readOnlyBus.getState().enabled &&
      WRITE_METHODS.includes(method) &&
      !AUTH_PATHS.some((path) => url.endsWith(path))
    ) {
      readOnlyBus.set(false);
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 503 && error.response?.data?.maintenance) {
      maintenanceBus.trigger(error.response.data.message);
      return Promise.reject(error);
    }

    // Mode lecture seule : l'action a été refusée par le serveur (423).
    // La réponse peut être un Blob (génération de PDF) : on reconstruit alors
    // un objet JSON exploitable par les pages.
    if (error.response?.status === 423) {
      const data = error.response.data;
      const message =
        data && typeof data === 'object' && !(data instanceof Blob) && data.message
          ? data.message
          : readOnlyBus.getState().message;

      readOnlyBus.blocked(message);
      error.isReadOnly = true;
      error.message = message;
      error.response.data = { read_only: true, message };
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;