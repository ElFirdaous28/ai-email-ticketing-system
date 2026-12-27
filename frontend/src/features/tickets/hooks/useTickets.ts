import { useEffect, useMemo, useState } from 'react'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { ticketService } from '../services/ticketService'
import type { Ticket, TicketFilters, TicketPage } from '../types/ticket.types'

const emptyPage: TicketPage = {
  data: [],
  meta: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: null, to: null },
}

export function useTickets(filters: TicketFilters) {
  const [result, setResult] = useState<{
    key: string
    page: TicketPage
    error: string | null
  } | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const query = useMemo(() => ({
    q: filters.q,
    status: filters.status,
    priority: filters.priority,
    category: filters.category,
    user_id: filters.user_id,
    date_from: filters.date_from,
    date_to: filters.date_to,
    page: filters.page,
    per_page: filters.per_page,
  }), [
    filters.q,
    filters.status,
    filters.priority,
    filters.category,
    filters.user_id,
    filters.date_from,
    filters.date_to,
    filters.page,
    filters.per_page,
  ])
  const requestKey = `${JSON.stringify(query)}:${refreshKey}`

  useEffect(() => {
    let active = true
    ticketService.list(query)
      .then((page) => {
        if (active) setResult({ key: requestKey, page, error: null })
      })
      .catch((requestError: unknown) => {
        if (active) setResult({
          key: requestKey,
          page: emptyPage,
          error: getAuthErrorMessage(requestError),
        })
      })

    return () => {
      active = false
    }
  }, [query, requestKey])

  const currentResult = result?.key === requestKey ? result : null
  return {
    ...(currentResult?.page ?? emptyPage),
    loading: currentResult === null,
    error: currentResult?.error ?? null,
    reload: () => setRefreshKey((current) => current + 1),
  }
}

export function useTicket(id: number | null) {
  const [result, setResult] = useState<{
    key: string
    ticket: Ticket | null
    error: string | null
  } | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const requestKey = `${id ?? 'invalid'}:${refreshKey}`

  useEffect(() => {
    let active = true

    if (id === null) {
      return () => {
        active = false
      }
    }

    ticketService.get(id)
      .then((ticket) => {
        if (active) setResult({ key: requestKey, ticket, error: null })
      })
      .catch((requestError: unknown) => {
        if (active) setResult({
          key: requestKey,
          ticket: null,
          error: getAuthErrorMessage(requestError),
        })
      })

    return () => {
      active = false
    }
  }, [id, requestKey])

  const currentResult = result?.key === requestKey ? result : null

  function setTicket(ticket: Ticket) {
    setResult({ key: requestKey, ticket, error: null })
  }

  return {
    ticket: currentResult?.ticket ?? null,
    loading: id !== null && currentResult === null,
    error: id === null ? 'Ticket not found.' : currentResult?.error ?? null,
    reload: () => setRefreshKey((current) => current + 1),
    setTicket,
  }
}
