export interface AuthUser {
  id: number
  name: string
  email: string
}

export interface AuthResponse {
  user: AuthUser
}

export interface Credentials {
  email: string
  password: string
}

export interface Registration extends Credentials {
  name: string
  password_confirmation: string
}

export interface ApiErrorPayload {
  message?: string
  errors?: Record<string, string[]>
}

export interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  authError: string | null
  login: (credentials: Credentials) => Promise<void>
  register: (details: Registration) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}
