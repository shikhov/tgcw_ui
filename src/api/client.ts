import axios from 'axios';
import type { LogEntry, Profile, Settings } from '../types';

export const api = axios.create({
  baseURL: 'api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('unauthorized'));
      // Redirect to login page
      window.location.hash = '/login';
    }
    return Promise.reject(error);
  }
);

export const profilesApi = {
  getAll: () => api.get<Profile[]>('profiles'),
  getByName: (name: string) => api.get<Profile>(`profiles/${name}`),
  create: (profile: Profile) => api.post<Profile>('profiles', profile),
  update: (name: string, profile: Partial<Profile>) => api.put<Profile>(`profiles/${name}`, profile),
  delete: (name: string) => api.delete(`profiles/${name}`),
};

export const settingsApi = {
  get: () => api.get<Settings>('settings'),
  update: (settings: Settings) => api.put<Settings>('settings', settings),
};

export const logsApi = {
  get: (params?: { after?: string; limit?: number }) => api.get<LogEntry[]>('logs', { params }),
};

