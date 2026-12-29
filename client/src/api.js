import axios from 'axios'
const api = axios.create({ baseURL: 'http://localhost:3000/api' })
api.interceptors.request.use(c => { const t = localStorage.getItem('token'); if (t) c.headers.Authorization = `Bearer ${t}`; return c })
api.interceptors.response.use(r => r.data.data, e => {
  if (e.response?.status === 401 && localStorage.getItem('token')) { localStorage.removeItem('token'); location.href = '/login' }
  return Promise.reject(new Error(e.response?.data?.error || 'Cannot reach the server'))
})
export default api
