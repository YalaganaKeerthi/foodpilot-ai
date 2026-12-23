import axios from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:8001'

const api = axios.create({
  baseURL: API_BASE_URL,

  timeout: 30000,

  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Request interceptor

api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem(
      'foodpilot_access_token'
    )

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`
    }

    return config
  },

  (error) => Promise.reject(error)
)

// Response interceptor

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem(
        'foodpilot_access_token'
      )
    }

    return Promise.reject(error)
  }
)

export default api