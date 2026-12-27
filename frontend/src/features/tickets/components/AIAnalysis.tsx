import { TicketPriorityBadge } from './TicketPriorityBadge'
import type { Ticket } from '../types/ticket.types'

export function AIAnalysis({ ticket }: { ticket: Ticket }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">AI analysis</p>
          <h2 className="mt-1 text-lg font-semibold capitalize text-foreground">{ticket.category}</h2>
        </div>
        <TicketPriorityBadge priority={ticket.priority} />
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Summary</h3>
          <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">{ticket.summary}</p>
        </div>
        {ticket.suggested_action && (
          <div>
            <h3 className="text-sm font-semibold text-foreground">Suggested action</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-muted">{ticket.suggested_action}</p>
          </div>
        )}
        {(ticket.order_reference || ticket.product_name) && (
          <dl className="grid gap-3 rounded-xl bg-background p-4 sm:grid-cols-2">
            {ticket.order_reference && (
              <div><dt className="text-xs font-medium text-muted">Order reference</dt><dd className="mt-1 text-sm text-foreground">{ticket.order_reference}</dd></div>
            )}
            {ticket.product_name && (
              <div><dt className="text-xs font-medium text-muted">Product</dt><dd className="mt-1 text-sm text-foreground">{ticket.product_name}</dd></div>
            )}
          </dl>
        )}
        {ticket.missing_information?.length ? (
          <div>
            <h3 className="text-sm font-semibold text-foreground">Missing information</h3>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-muted">
              {ticket.missing_information.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
