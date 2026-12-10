import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const hadToken = !!localStorage.getItem('token');
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      // Only redirect when a session existed (expired/invalid), not for anonymous browsing
      if (hadToken) {
        window.location.href = '/signin';
      }
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  confirmEmail: (token) => api.post('/auth/confirm-email', { token }),
  resendConfirmEmail: () => api.post('/auth/resend-confirmation'),
  getMe: () => api.get('/auth/me'),
  updatePrivacy: (data) => api.put('/auth/privacy', data),
  deleteAccount: () => api.delete('/auth/account'),
};

export const contactAPI = {
  send: (data) => api.post('/contact', data),
};

export const adminAPI = {
  getAllUsers: () => api.get('/auth/users'),
  updateUserRole: (id, role) => api.put(`/auth/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/auth/users/${id}`),
  getAllProjects: () => api.get('/project/all'),
  getAiUsage: (days = 7) => api.get('/admin/ai-usage', { params: { days } }),
  getTopicGeneratorUsage: (days = 30) => api.get('/admin/topic-generator', { params: { days } }),
};


export const projectAPI = {
  getProjects: () => api.get('/project'),
  getProject: (id) => api.get(`/project/${id}`),
  createProject: (data) => api.post('/project', data),
  updateProject: (id, data) => api.put(`/project/${id}`, data),
  deleteProject: (id) => api.delete(`/project/${id}`),
  saveDraft: (id, data) => api.post(`/project/${id}/save`, data),
  // Text writes are small and finish in seconds. A timeout means a dropped
  // mobile connection fails with a clear error instead of leaving the editor
  // (or the import sheet) waiting on a request that will never answer.
  importChapter: (id, data) => api.post(`/project/${id}/chapters`, data, { timeout: 60000 }),
  importProjectDocument: (id, data) => api.post(`/project/${id}/import-project`, data, { timeout: 120000 }),
  savePreliminaryPage: (id, key, content) => api.put(`/project/${id}/preliminary/${key}`, { content }, { timeout: 60000 }),
  deletePreliminaryPage: (id, key) => api.delete(`/project/${id}/preliminary/${key}`),
  saveContent: (id, data) => api.post(`/project/${id}/saved-content`, data),
  getSavedContent: (id) => api.get(`/project/${id}/saved-content`),
  // Pull chapters/pages saved from the chat into the project before editing.
  syncSavedContent: (id) => api.post(`/project/${id}/sync-saved-content`, {}, { timeout: 60000 }),
};

export const savedContentAPI = {
  saveContent: (data) => api.post('/saved-content', data),
  getSavedContents: (params) => api.get('/saved-content', { params }),
};

export const aiAPI = {
  generateTopics: (data) => api.post('/ai/topics', data),
  supplementTopics: (data) => api.post('/ai/topics/gap', data),
  reportTopicBank: (data) => api.post('/ai/topics/bank', data),
  generateChapter: (data) => api.post('/ai/generate', data),
  generatePreliminaryPage: (data) => api.post('/ai/preliminary', data),
  chat: (data) => api.post('/ai/chat', data),
  reviseChapter: (data) => api.post('/ai/revise', data),
  chatTopicGeneration: (data) => api.post('/ai/chat/topic-generation', data),
  generateOutline: (projectId, options = {}) => api.post('/ai/outline', {
    projectId,
    forceRefresh: Boolean(options.forceRefresh)
  }),
  getModels: () => api.get('/ai/models'),
};

export const surveyAPI = {
  generate: (projectId, data) => api.post(`/surveys/generate/${projectId}`, data || {}),
  importFromChapter: (projectId, data) => api.post(`/surveys/from-chapter/${projectId}`, data || {}),
  getByProject: (projectId) => api.get(`/surveys/project/${projectId}`),
  create: (projectId, data) => api.post(`/surveys/project/${projectId}`, data || {}),
  remove: (surveyId) => api.delete(`/surveys/${surveyId}`),
  update: (surveyId, data) => api.patch(`/surveys/${surveyId}`, data),
  publish: (surveyId) => api.patch(`/surveys/${surveyId}/publish`),
  unpublish: (surveyId) => api.patch(`/surveys/${surveyId}/unpublish`),
  results: (surveyId) => api.get(`/surveys/${surveyId}/results`),
  responses: (surveyId, params) => api.get(`/surveys/${surveyId}/responses`, { params }),
  getPublic: (slug) => api.get(`/surveys/public/${slug}`),
  submitPublic: (slug, answers) => api.post(`/surveys/public/${slug}/submit`, { answers }),
};

export const analysisAPI = {
  listForProject: (projectId) => api.get(`/analysis/project/${projectId}`),
  analyzeSurvey: (surveyId) => api.get(`/analysis/survey/${surveyId}`),
  saveSurveyTests: (surveyId, hypothesisTests) => api.put(`/analysis/survey/${surveyId}/hypotheses`, { hypothesisTests }),
  importDataset: (projectId, data) => api.post(`/analysis/project/${projectId}/import`, data || {}),
  analyzeDataset: (datasetId) => api.get(`/analysis/dataset/${datasetId}`),
  saveDatasetTests: (datasetId, hypothesisTests) => api.put(`/analysis/dataset/${datasetId}/hypotheses`, { hypothesisTests }),
  removeDataset: (datasetId) => api.delete(`/analysis/dataset/${datasetId}`),
};

export const helpAPI = {
  getArticles: () => api.get('/help/articles'),
  getArticle: (slug) => api.get(`/help/articles/${slug}`),
  getSuggestions: () => api.get('/help/suggestions'),
  ask: (question) => api.post('/help/ask', { question }),
  submitFeedback: (questionId, helpful) => api.post('/help/feedback', { questionId, helpful }),
  getAnalytics: (days = 30) => api.get('/help/analytics', { params: { days } }),
  getQuestions: (params) => api.get('/help/questions', { params }),
};

export const conversationAPI = {
  // Conversation CRUD
  createConversation: (data) => api.post('/conversations', data),
  getConversations: (params) => api.get('/conversations', { params }),
  getConversation: (id) => api.get(`/conversations/${id}`),
  updateConversation: (id, data) => api.put(`/conversations/${id}`, data),
  deleteConversation: (id) => api.delete(`/conversations/${id}`),

  // Message operations
  addMessage: (conversationId, messageData) => api.post(`/conversations/${conversationId}/messages`, messageData),

  // Statistics
  getStats: () => api.get('/conversations/stats'),
};

export default api;
