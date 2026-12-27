import type { TicketStatus } from '../types/ticket.types'

const statusStyles: Record<TicketStatus, string> = {
  open: 'bg-warning/10 text-warning',
  in_progress: 'bg-info/10 text-info',
  resolved: 'bg-success/10 text-success',
}

const statusLabels: Record<TicketStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  )
}
