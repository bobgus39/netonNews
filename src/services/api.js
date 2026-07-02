import axios from 'axios'

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL ?? '') + '/api',
  timeout: 10000,
})

export const articlesAPI = {
  getAll: (params) => api.get('/articles', { params }),
  getById: (id) => api.get(`/articles/id/${id}`),
  getBySlug: (slug) => api.get(`/articles/${slug}`),
  getByCategory: (categorySlug, params) => api.get(`/articles/category/${categorySlug}`, { params }),
  getFeatured: () => api.get('/articles/featured'),
  getLatest: (limit = 10) => api.get('/articles/latest', { params: { limit } }),
  getMostRead: (limit = 8) => api.get('/articles/most-read', { params: { limit } }),
  search: (q, params) => api.get('/articles/search', { params: { q, ...params } }),
  create: (data) => api.post('/articles', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/articles/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/articles/${id}`),
  getForSocialCard: (slug) => api.get(`/articles/${slug}/social-card`),
}

export const categoriesAPI = {
  getAll: () => api.get('/categories'),
  getBySlug: (slug) => api.get(`/categories/${slug}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
}

export default api
