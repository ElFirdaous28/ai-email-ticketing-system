import { Link } from 'react-router-dom'
import { TicketTable } from '../../tickets/components/TicketTable'
import type { Ticket } from '../../tickets/types/ticket.types'

export function RecentTickets({ tickets }: { tickets: Ticket[] }) {
  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Recent tickets</h2>
          <p className="mt-1 text-sm text-muted">The latest tickets in your workspace.</p>
        </div>
        <Link className="text-sm font-semibold text-primary hover:underline" to="/tickets">View all tickets</Link>
      </div>
      {tickets.length ? (
        <TicketTable tickets={tickets} />
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-10 text-center">
          <p className="font-medium text-foreground">No tickets yet</p>
          <p className="mt-1 text-sm text-muted">New tickets will appear here when they are created.</p>
        </div>
      )}
    </section>
  )
}
