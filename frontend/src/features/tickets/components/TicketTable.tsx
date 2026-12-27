import { Link } from 'react-router-dom'
import { TicketPriorityBadge } from './TicketPriorityBadge'
import { TicketStatusBadge } from './TicketStatusBadge'
import type { Ticket } from '../types/ticket.types'

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value))
}

export function TicketTable({ tickets }: { tickets: Ticket[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
      <table className="w-full min-w-190 divide-y divide-border text-left">
        <thead className="bg-background/70">
          <tr className="text-xs font-semibold uppercase tracking-wide text-muted">
            <th className="px-5 py-3.5">Ticket</th>
            <th className="px-5 py-3.5">Category</th>
            <th className="px-5 py-3.5">Priority</th>
            <th className="px-5 py-3.5">Status</th>
            <th className="px-5 py-3.5">Assignee</th>
            <th className="px-5 py-3.5">Created</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tickets.map((ticket) => (
            <tr className="transition hover:bg-background/50" key={ticket.id}>
              <td className="max-w-sm px-5 py-4">
                <Link className="block truncate font-semibold text-foreground hover:text-primary" to={`/tickets/${ticket.id}`}>
                  {ticket.email_subject}
                </Link>
                <p className="mt-1 truncate text-xs text-muted">{ticket.customer_email}</p>
              </td>
              <td className="px-5 py-4 text-sm capitalize text-muted">{ticket.category}</td>
              <td className="px-5 py-4"><TicketPriorityBadge priority={ticket.priority} /></td>
              <td className="px-5 py-4"><TicketStatusBadge status={ticket.status} /></td>
              <td className="px-5 py-4 text-sm text-muted">{ticket.user?.name ?? 'Unassigned'}</td>
              <td className="whitespace-nowrap px-5 py-4 text-sm text-muted">{formatDate(ticket.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
