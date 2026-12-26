import { api } from '../../../services/api'
import type { AuthUser } from '../../auth/types/auth.types'

export type Agent = AuthUser & { created_at: string }

export interface NewAgent {
  name: string
  email: string
  password: string
  password_confirmation: string
}

export interface UpdatedAgent {
  name: string
  email: string
  password?: string
  password_confirmation?: string
}

export const agentService = {
  async list(): Promise<Agent[]> {
    const response = await api.get<{ data: Agent[] }>('/agents')
    return response.data.data
  },

  async create(agent: NewAgent): Promise<Agent> {
    const response = await api.post<{ agent: Agent }>('/agents', agent)
    return response.data.agent
  },

  async update(id: number, agent: UpdatedAgent): Promise<Agent> {
    const response = await api.patch<{ agent: Agent }>(`/agents/${id}`, agent)
    return response.data.agent
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/agents/${id}`)
  },
}
