import { api } from '../../../services/api'
import type {
  Ticket,
  TicketFilters,
  TicketPagination,
  TicketPage,
  TicketUpdatePayload,
} from '../types/ticket.types'

export const ticketService = {
  async list(filters: TicketFilters = {}): Promise<TicketPage> {
    const response = await api.get<TicketPagination & { data: Ticket[] }>('/tickets', {
      params: filters,
    })
    const { current_page, last_page, per_page, total, from, to } = response.data

    return {
      data: response.data.data,
      meta: { current_page, last_page, per_page, total, from, to },
    }
  },

  async get(id: number): Promise<Ticket> {
    const response = await api.get<{ ticket: Ticket }>(`/tickets/${id}`)
    return response.data.ticket
  },

  async update(id: number, payload: TicketUpdatePayload): Promise<Ticket> {
    const response = await api.patch<{ ticket: Ticket }>(`/tickets/${id}`, payload)
    return response.data.ticket
  },

  async assign(id: number, userId: number): Promise<Ticket> {
    const response = await api.patch<{ ticket: Ticket }>(`/tickets/${id}/assignment`, {
      user_id: userId,
    })
    return response.data.ticket
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/tickets/${id}`)
  },
}
