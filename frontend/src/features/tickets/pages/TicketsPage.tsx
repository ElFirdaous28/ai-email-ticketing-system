import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../../../components/layout/PageHeader'
import { agentService } from '../../admin/services/agentService'
import { useAuth } from '../../auth/hooks/useAuth'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { TicketFilters } from '../components/TicketFilters'
import { TicketTable } from '../components/TicketTable'
import { useTickets } from '../hooks/useTickets'
import type { Agent } from '../../admin/services/agentService'
import type { TicketFilters as TicketFilterValues } from '../types/ticket.types'

function filtersFromSearch(searchParams: URLSearchParams, isAdmin: boolean): TicketFilterValues {
  const status = searchParams.get('status') ?? ''
  const priority = searchParams.get('priority') ?? ''

  return {
    q: searchParams.get('q') || undefined,
    status: status === 'open' || status === 'in_progress' || status === 'resolved' ? status : undefined,
    priority: priority === 'low' || priority === 'medium' || priority === 'high' ? priority : undefined,
    category: searchParams.get('category') || undefined,
    user_id: isAdmin ? searchParams.get('user_id') || undefined : undefined,
    date_from: searchParams.get('date_from') || undefined,
    date_to: searchParams.get('date_to') || undefined,
  }
}

export function TicketsPage() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const isAdmin = user?.role === 'admin'
  const [draft, setDraft] = useState(() => filtersFromSearch(searchParams, isAdmin))
  const [filters, setFilters] = useState<TicketFilterValues>(() => ({
    ...filtersFromSearch(searchParams, isAdmin),
    page: 1,
    per_page: 20,
  }))
  const [agents, setAgents] = useState<Agent[]>([])
  const [agentError, setAgentError] = useState<string | null>(null)
  const [filterError, setFilterError] = useState<string | null>(null)
  const { data: tickets, meta, loading, error, reload } = useTickets(filters)

  useEffect(() => {
    if (!isAdmin) return
    let active = true
    agentService.list()
      .then((result) => {
        if (active) setAgents(result)
      })
      .catch((requestError: unknown) => {
        if (active) setAgentError(getAuthErrorMessage(requestError))
      })
    return () => {
      active = false
    }
  }, [isAdmin])

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFilterError(null)
    if (draft.date_from && draft.date_to && draft.date_to < draft.date_from) {
      setFilterError('The end date must be on or after the start date.')
      return
    }

    const appliedFilters: TicketFilterValues = {
      q: draft.q?.trim() || undefined,
      status: draft.status || undefined,
      priority: draft.priority || undefined,
      category: draft.category?.trim() || undefined,
      user_id: isAdmin ? draft.user_id || undefined : undefined,
      date_from: draft.date_from || undefined,
      date_to: draft.date_to || undefined,
      page: 1,
      per_page: 20,
    }
    setFilters(appliedFilters)
    const nextParams = new URLSearchParams()
    for (const [key, value] of Object.entries(appliedFilters)) {
      if (value !== undefined && key !== 'page' && key !== 'per_page') {
        nextParams.set(key, String(value))
      }
    }
    setSearchParams(nextParams, { replace: true })
  }

  function clearFilters() {
    setDraft({})
    setFilters({ page: 1, per_page: 20 })
    setFilterError(null)
    setSearchParams({}, { replace: true })
  }

  function goToPage(page: number) {
    setFilters((current) => ({ ...current, page }))
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-10">
      <PageHeader
        description={isAdmin ? 'Search and manage tickets across your support team.' : 'Search and manage tickets assigned to you.'}
        eyebrow="Workspace"
        title="Tickets"
      />
      {agentError && <p className="mb-4 rounded-lg border border-warning/20 bg-warning/5 px-4 py-3 text-sm text-warning" role="status">Agent filters are unavailable. {agentError}</p>}
      <TicketFilters
        agents={agents}
        isAdmin={isAdmin}
        onChange={(field, value) => setDraft((current) => ({ ...current, [field]: value }))}
        onClear={clearFilters}
        onSubmit={applyFilters}
        value={draft}
      />
      {filterError && <p className="mb-4 text-sm text-error" role="alert">{filterError}</p>}
      {loading ? (
        <div className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted" role="status">
          Loading tickets…
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-error/20 bg-error/5 px-5 py-8 text-center">
          <p className="text-sm text-error" role="alert">{error}</p>
          <button className="mt-3 text-sm font-semibold text-error hover:underline" onClick={reload} type="button">Try again</button>
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface px-5 py-14 text-center">
          <h2 className="font-semibold text-foreground">No tickets found</h2>
          <p className="mt-1 text-sm text-muted">Try adjusting your filters or check back when tickets are assigned.</p>
        </div>
      ) : (
        <>
          <TicketTable tickets={tickets} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
            <p>
              Showing {meta.from ?? 0}–{meta.to ?? 0} of {meta.total} tickets
            </p>
            <div className="flex items-center gap-2">
              <button
                className="rounded-lg border border-border px-3 py-2 font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
                disabled={meta.current_page <= 1 || loading}
                onClick={() => goToPage(meta.current_page - 1)}
                type="button"
              >
                Previous
              </button>
              <span className="px-2">Page {meta.current_page} of {meta.last_page}</span>
              <button
                className="rounded-lg border border-border px-3 py-2 font-medium text-foreground transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
                disabled={meta.current_page >= meta.last_page || loading}
                onClick={() => goToPage(meta.current_page + 1)}
                type="button"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
