import axios from 'axios'

// true  -> services return sample data from src/data/mockData.js
// false -> services call the real Spring Boot API
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export const TOKEN_KEY = 'skillswap_token'

// One shared Axios instance: every request starts from this base URL
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

// Before every request, attach the JWT token (if the user is logged in)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// If the server says the token is missing or expired (401), log the user out.
// Login and register calls are skipped so a wrong password shows its own error.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem(TOKEN_KEY)
      window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

// Pretends to be a network call: waits a moment, then returns a copy of the data.
// The copy (structuredClone) stops pages from accidentally changing the sample data.
export const simulate = (data, delay = 400) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), delay)
  })

export default api
