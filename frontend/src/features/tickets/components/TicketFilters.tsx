import type { FormEvent } from 'react'
import type { Agent } from '../../admin/services/agentService'
import type { TicketFilters as TicketFilterValues } from '../types/ticket.types'

type TicketFilterField = 'q' | 'status' | 'priority' | 'category' | 'user_id' | 'date_from' | 'date_to'

type TicketFiltersProps = {
  value: TicketFilterValues
  agents: Agent[]
  isAdmin: boolean
  onChange: (field: TicketFilterField, value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onClear: () => void
}

const fieldClass = 'w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-secondary focus:ring-4 focus:ring-secondary/10'

export function TicketFilters({
  value,
  agents,
  isAdmin,
  onChange,
  onSubmit,
  onClear,
}: TicketFiltersProps) {
  return (
    <form className="mb-6 rounded-2xl border border-border bg-surface p-4 sm:p-5" onSubmit={onSubmit}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-semibold text-muted">Search tickets</span>
          <input
            className={fieldClass}
            onChange={(event) => onChange('q', event.target.value)}
            placeholder="Subject, customer, summary…"
            type="search"
            value={value.q ?? ''}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-muted">Status</span>
          <select className={fieldClass} onChange={(event) => onChange('status', event.target.value)} value={value.status ?? ''}>
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-muted">Priority</span>
          <select className={fieldClass} onChange={(event) => onChange('priority', event.target.value)} value={value.priority ?? ''}>
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-muted">Category</span>
          <input
            className={fieldClass}
            onChange={(event) => onChange('category', event.target.value)}
            placeholder="Any category"
            value={value.category ?? ''}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-muted">From date</span>
          <input className={fieldClass} onChange={(event) => onChange('date_from', event.target.value)} type="date" value={value.date_from ?? ''} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-semibold text-muted">To date</span>
          <input className={fieldClass} onChange={(event) => onChange('date_to', event.target.value)} type="date" value={value.date_to ?? ''} />
        </label>
        {isAdmin && (
          <label>
            <span className="mb-1.5 block text-xs font-semibold text-muted">Assigned agent</span>
            <select className={fieldClass} onChange={(event) => onChange('user_id', event.target.value)} value={value.user_id ?? ''}>
              <option value="">All agents</option>
              {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
            </select>
          </label>
        )}
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button className="rounded-lg px-4 py-2 text-sm font-medium text-muted transition hover:bg-background hover:text-foreground" onClick={onClear} type="button">
          Clear filters
        </button>
        <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover" type="submit">
          Apply filters
        </button>
      </div>
    </form>
  )
}
