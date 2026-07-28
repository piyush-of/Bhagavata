import { api } from './client';

const qs = (params) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

export const shlokasApi = {
  daily: () => api.get('/shlokas/daily'),
  chapters: () => api.get('/shlokas/chapters'),
  chapter: (num, page = 1, limit = 20) => api.get(`/shlokas/chapters/${num}?${qs({ page, limit })}`),
  list: ({ chapter, q, page = 1, limit = 20 } = {}) => api.get(`/shlokas?${qs({ chapter, q, page, limit })}`),
  get: (id) => api.get(`/shlokas/${id}`),
  toggleBookmark: (id) => api.post(`/shlokas/${id}/bookmark`),
  bookmarks: () => api.get('/users/me/bookmarks'),
};
