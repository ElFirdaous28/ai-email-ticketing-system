import { ticketService } from '../../tickets/services/ticketService'
import type { Ticket } from '../../tickets/types/ticket.types'

export interface DashboardOverview {
  total: number
  open: number
  inProgress: number
  resolved: number
  highPriority: number
  recentTickets: Ticket[]
}

export const dashboardService = {
  async getOverview(): Promise<DashboardOverview> {
    const [all, open, inProgress, resolved, highPriority, recent] = await Promise.all([
      ticketService.list({ page: 1, per_page: 1 }),
      ticketService.list({ status: 'open', page: 1, per_page: 1 }),
      ticketService.list({ status: 'in_progress', page: 1, per_page: 1 }),
      ticketService.list({ status: 'resolved', page: 1, per_page: 1 }),
      ticketService.list({ priority: 'high', page: 1, per_page: 1 }),
      ticketService.list({ page: 1, per_page: 5 }),
    ])

    return {
      total: all.meta.total,
      open: open.meta.total,
      inProgress: inProgress.meta.total,
      resolved: resolved.meta.total,
      highPriority: highPriority.meta.total,
      recentTickets: recent.data,
    }
  },
}
