import type { Ticket } from '../types/ticket.types'

export function CustomerEmail({ ticket }: { ticket: Ticket }) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <h2 className="text-base font-semibold text-foreground">Customer email</h2>
      <div className="mt-4 border-b border-border pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">From</p>
        <p className="mt-1 break-all text-sm text-foreground">{ticket.customer_email}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">Subject</p>
        <p className="mt-1 text-sm font-medium text-foreground">{ticket.email_subject}</p>
      </div>
      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Original message</p>
        <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-6 text-foreground">
          {ticket.original_email}
        </pre>
      </div>
    </section>
  )
}
