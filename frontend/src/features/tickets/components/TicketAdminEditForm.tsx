import type { FormEvent } from 'react'
import type { Ticket, TicketUpdatePayload } from '../types/ticket.types'

type TicketAdminEditFormProps = {
  ticket: Ticket
  busy: boolean
  error: string | null
  onSave: (payload: TicketUpdatePayload) => void
  onCancel: () => void
}

const fieldClass = 'mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-secondary focus:ring-4 focus:ring-secondary/10'

export function TicketAdminEditForm({ ticket, busy, error, onSave, onCancel }: TicketAdminEditFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const lines = String(values.get('missing_information') ?? '')
      .split('\n')
      .map((item) => item.trim())
      .filter(Boolean)

    onSave({
      email_subject: String(values.get('email_subject')),
      customer_email: String(values.get('customer_email')),
      original_email: String(values.get('original_email')),
      category: String(values.get('category')),
      summary: String(values.get('summary')),
      priority: String(values.get('priority')) as Ticket['priority'],
      order_reference: String(values.get('order_reference') ?? '').trim() || null,
      product_name: String(values.get('product_name') ?? '').trim() || null,
      suggested_action: String(values.get('suggested_action') ?? '').trim() || null,
      missing_information: lines.length ? lines : null,
    })
  }

  return (
    <form className="rounded-2xl border border-border bg-surface p-5 sm:p-6" onSubmit={handleSubmit}>
      <h2 className="text-base font-semibold text-foreground">Edit ticket details</h2>
      {error && <p className="mt-4 rounded-lg border border-error/20 bg-error/5 px-3 py-2.5 text-sm text-error" role="alert">{error}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="text-sm font-medium text-foreground">Subject</span>
          <input className={fieldClass} defaultValue={ticket.email_subject} name="email_subject" required />
        </label>
        <label>
          <span className="text-sm font-medium text-foreground">Customer email</span>
          <input className={fieldClass} defaultValue={ticket.customer_email} name="customer_email" required type="email" />
        </label>
        <label>
          <span className="text-sm font-medium text-foreground">Category</span>
          <input className={fieldClass} defaultValue={ticket.category} name="category" required />
        </label>
        <label>
          <span className="text-sm font-medium text-foreground">Priority</span>
          <select className={fieldClass} defaultValue={ticket.priority} name="priority">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        <label>
          <span className="text-sm font-medium text-foreground">Order reference</span>
          <input className={fieldClass} defaultValue={ticket.order_reference ?? ''} name="order_reference" />
        </label>
        <label>
          <span className="text-sm font-medium text-foreground">Product</span>
          <input className={fieldClass} defaultValue={ticket.product_name ?? ''} name="product_name" />
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm font-medium text-foreground">Summary</span>
          <textarea className={fieldClass} defaultValue={ticket.summary} name="summary" required rows={3} />
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm font-medium text-foreground">Original customer email</span>
          <textarea className={fieldClass} defaultValue={ticket.original_email} name="original_email" required rows={5} />
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm font-medium text-foreground">Suggested action</span>
          <textarea className={fieldClass} defaultValue={ticket.suggested_action ?? ''} name="suggested_action" rows={3} />
        </label>
        <label className="sm:col-span-2">
          <span className="text-sm font-medium text-foreground">Missing information (one item per line)</span>
          <textarea className={fieldClass} defaultValue={ticket.missing_information?.join('\n') ?? ''} name="missing_information" rows={3} />
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-background" onClick={onCancel} type="button">Cancel</button>
        <button className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60" disabled={busy} type="submit">
          {busy ? 'Saving…' : 'Save details'}
        </button>
      </div>
    </form>
  )
}
