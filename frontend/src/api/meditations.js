import { api } from './client';

export const meditationsApi = {
  log: (durationMinutes, notes) => api.post('/meditations', { durationMinutes, notes }),
  history: () => api.get('/meditations'),
  stats: () => api.get('/meditations/stats'),
};
