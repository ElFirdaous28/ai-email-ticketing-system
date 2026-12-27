import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Ticket, TicketStatus } from '../types/ticket.types'
import { SuggestedReply } from './SuggestedReply'

type TicketStatusFormProps = {
  ticket: Ticket
  busy: boolean
  onSave: (status: TicketStatus, suggestedReply: string) => void
}

export function TicketStatusForm({ ticket, busy, onSave }: TicketStatusFormProps) {
  const [status, setStatus] = useState(ticket.status)
  const [reply, setReply] = useState(ticket.suggested_reply ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave(status, reply)
  }

  return (
    <form className="rounded-2xl border border-border bg-surface p-5 sm:p-6" onSubmit={handleSubmit}>
      <h2 className="text-base font-semibold text-foreground">Update ticket</h2>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm font-medium text-foreground">Status</span>
        <select
          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-secondary focus:ring-4 focus:ring-secondary/10"
          onChange={(event) => setStatus(event.target.value as TicketStatus)}
          value={status}
        >
          <option value="open">Open</option>
          <option value="in_progress">In progress</option>
          <option value="resolved">Resolved</option>
        </select>
      </label>
      <div className="mt-5">
        <SuggestedReply onChange={setReply} value={reply} />
      </div>
      <div className="mt-4 flex justify-end">
        <button
          className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={busy}
          type="submit"
        >
          {busy ? 'Saving…' : 'Save updates'}
        </button>
      </div>
    </form>
  )
}
