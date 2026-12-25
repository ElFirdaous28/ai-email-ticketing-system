import axios from 'axios'
import { api, initializeCsrfCookie } from '../../../services/api'
import type {
  ApiErrorPayload,
  AuthResponse,
  AuthUser,
  Credentials,
  Registration,
} from '../types/auth.types'

export const authService = {
  async getCurrentUser(): Promise<AuthUser> {
    const response = await api.get<AuthUser>('/user')
    return response.data
  },

  async login(credentials: Credentials): Promise<AuthUser> {
    await initializeCsrfCookie()
    const response = await api.post<AuthResponse>('/login', credentials)
    return response.data.user
  },

  async register(details: Registration): Promise<AuthUser> {
    await initializeCsrfCookie()
    const response = await api.post<AuthResponse>('/register', details)
    return response.data.user
  },

  async logout(): Promise<void> {
    await initializeCsrfCookie()
    await api.post('/logout')
  },
}

export function isUnauthorized(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 401
}

export function getAuthValidationErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError<ApiErrorPayload>(error)) {
    return {}
  }

  return Object.fromEntries(
    Object.entries(error.response?.data?.errors ?? {}).map(([field, messages]) => [
      field,
      messages[0] ?? 'Please check this field.',
    ]),
  )
}

export function getAuthErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    return error.response?.data?.message ?? 'Unable to connect. Please try again.'
  }

  return 'An unexpected error occurred. Please try again.'
}
