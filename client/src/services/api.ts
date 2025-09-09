import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth API
export const authAPI = {
  getAuthUrl: () => api.get('/auth/url'),
  authenticate: (code: string) => api.post('/auth/callback', { code }),
  getStatus: () => api.get('/auth/status'),
  getUserInfo: () => api.get('/auth/user'),
  logout: () => api.post('/auth/logout'),
};

// Messages API
export const messagesAPI = {
  getMessages: (params?: { page?: number; limit?: number; liveChatId?: string }) =>
    api.get('/messages', { params }),
  getRecent: () => api.get('/messages/recent'),
  getMessage: (id: string) => api.get(`/messages/${id}`),
  getUserMessages: (channelId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/messages/user/${channelId}`, { params }),
  searchMessages: (query: string, params?: { page?: number; limit?: number }) =>
    api.get(`/messages/search/${query}`, { params }),
};

// Banned Words API
export const bannedWordsAPI = {
  getWords: () => api.get('/banned-words'),
  addWord: (word: string, severity: 'delete' | 'timeout' | 'ban' = 'delete', case_sensitive: boolean = false) =>
    api.post('/banned-words', { word, severity, case_sensitive }),
  updateWord: (id: string, word: string, severity: 'delete' | 'timeout' | 'ban', case_sensitive: boolean) =>
    api.put(`/banned-words/${id}`, { word, severity, case_sensitive }),
  deleteWord: (id: string) => api.delete(`/banned-words/${id}`),
  bulkAdd: (words: string[]) => api.post('/banned-words/bulk', { words }),
  clearAll: () => api.delete('/banned-words'),
};

// Logs API
export const logsAPI = {
  getLogs: (params?: { page?: number; limit?: number; action?: string; user?: string }) =>
    api.get('/logs', { params }),
  getRecent: () => api.get('/logs/recent'),
  getByAction: (action: string, params?: { page?: number; limit?: number }) =>
    api.get(`/logs/action/${action}`, { params }),
  getUserLogs: (channelId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/logs/user/${channelId}`, { params }),
  getStats: () => api.get('/logs/stats'),
  exportCSV: () => api.get('/logs/export/csv', { responseType: 'blob' }),
};

// Moderation API
export const moderationAPI = {
  moderate: (messageId: string, action: 'delete' | 'timeout' | 'ban') =>
    api.post(`/moderate/${messageId}`, { action }),
  getStats: () => api.get('/moderate/stats'),
  getUserHistory: (channelId: string, params?: { page?: number; limit?: number }) =>
    api.get(`/moderate/user/${channelId}`, { params }),
  bulkModerate: (messageIds: string[], action: 'delete' | 'timeout' | 'ban') =>
    api.post('/moderate/bulk', { messageIds, action }),
};

export default api;
