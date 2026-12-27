import type { TicketPriority } from '../types/ticket.types'

const priorityStyles: Record<TicketPriority, string> = {
  low: 'bg-info/10 text-info',
  medium: 'bg-warning/10 text-warning',
  high: 'bg-error/10 text-error',
}

export function TicketPriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${priorityStyles[priority]}`}>
      {priority}
    </span>
  )
}
