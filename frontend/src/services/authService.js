import api from './api'

const TOKEN_KEY = 'foodpilot_access_token'

// Save JWT token
export function saveToken(token) {
  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('Invalid authentication token')
  }

  sessionStorage.setItem(TOKEN_KEY, token)
}

// Retrieve JWT token
export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

// Remove JWT token
export function removeToken() {
  sessionStorage.removeItem(TOKEN_KEY)
}

// Check whether a token exists
export function hasToken() {
  return Boolean(getToken())
}

// Register user
export async function registerUser(data) {
  const response = await api.post(
    '/api/auth/register',
    data
  )

  saveToken(response.data.token)

  return response.data
}

// Login user
export async function loginUser(email, password) {
  const response = await api.post(
    '/api/auth/login',
    {
      email,
      password,
    }
  )

  saveToken(response.data.token)

  return response.data
}

// Retrieve authenticated user profile
export async function getCurrentUser() {
  const response = await api.get('/api/auth/me')

  return response.data
}

// Update user profile
export async function updateUserProfile(profile) {
  const response = await api.put(
    '/api/auth/profile',
    profile
  )

  return response.data
}

// Create evaluation user
export async function createEvaluationUser(profile) {
  const response = await api.post(
    '/api/eval/token',
    profile
  )

  saveToken(response.data.token)

  return response.data
}

// Logout user
export function logoutUser() {
  removeToken()
}