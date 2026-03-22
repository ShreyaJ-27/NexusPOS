import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('admin-token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin-token')
      localStorage.removeItem('admin-user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const loginAdmin        = (data)     => api.post('/auth/login',          data)
export const getDashboardStats = ()         => api.get('/reports/dashboard')
export const getSalesByDate    = (date)     => api.get('/reports/sales',         { params: { date } })
export const getProducts       = (params)   => api.get('/products',              { params })
export const getLowStock       = ()         => api.get('/products/low-stock')
export const updateProduct     = (id, data) => api.put(`/products/${id}`,        data)
export const bulkUpdatePrices  = (updates)  => api.post('/products/bulk-price',  { updates })
export const getOrders         = (params)   => api.get('/orders',                { params })

export default api
