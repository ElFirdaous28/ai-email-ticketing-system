import { api, apiOrigin, initializeCsrfCookie } from '../../../services/api'

export interface GmailStatus {
  connected: boolean
  email: string | null
  connected_at: string | null
}

export const gmailService = {
  async status(): Promise<GmailStatus> {
    const response = await api.get<GmailStatus>('/gmail/status')
    return response.data
  },

  async disconnect(): Promise<void> {
    await initializeCsrfCookie()
    await api.delete('/gmail/disconnect')
  },

  connectUrl(): string {
    return `${apiOrigin}/api/gmail/connect`
  },
}
