import api, { USE_MOCK, simulate } from './api'
import { currentUser } from '../data/mockData'

const MOCK_TOKEN = 'mock-jwt-token'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// POST /api/auth/login   { email, password }  ->  { token, user }
export async function login({ email, password }) {
  if (!USE_MOCK) {
    const { data } = await api.post('/auth/login', { email, password })
    return data
  }

  // Sample mode: any valid email with a password of 6+ characters works
  if (!EMAIL_PATTERN.test(email) || password.length < 6) {
    await simulate(null)
    throw new Error('Invalid email or password')
  }
  return simulate({ token: MOCK_TOKEN, user: currentUser })
}

// POST /api/auth/register   { name, email, password, university }  ->  { token, user }
// The backend logs the new student in right away by returning a token.
export async function register(details) {
  if (!USE_MOCK) {
    const { data } = await api.post('/auth/register', details)
    return data
  }

  // Sample mode: you keep the sample account's skills and requests, with your own name
  Object.assign(currentUser, {
    name: details.name.trim(),
    email: details.email.trim(),
    university: details.university.trim(),
  })
  return simulate({ token: MOCK_TOKEN, user: currentUser })
}
