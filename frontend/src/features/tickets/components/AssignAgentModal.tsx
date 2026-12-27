import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Modal } from '../../../components/ui/Modal'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { agentService } from '../../admin/services/agentService'
import { ticketService } from '../services/ticketService'
import type { Agent } from '../../admin/services/agentService'
import type { Ticket } from '../types/ticket.types'

type AssignAgentModalProps = {
  ticket: Ticket
  onClose: () => void
  onAssigned: (ticket: Ticket) => void
}

export function AssignAgentModal({ ticket, onClose, onAssigned }: AssignAgentModalProps) {
  const [agents, setAgents] = useState<Agent[]>([])
  const [agentLoading, setAgentLoading] = useState(true)
  const [agentError, setAgentError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    agentService.list()
      .then((result) => {
        if (active) {
          setAgents(result)
          setSelectedId(result.some((agent) => agent.id === ticket.user_id) ? String(ticket.user_id) : '')
        }
      })
      .catch((requestError: unknown) => {
        if (active) setAgentError(getAuthErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setAgentLoading(false)
      })
    return () => {
      active = false
    }
  }, [ticket.user_id])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      onAssigned(await ticketService.assign(ticket.id, Number(selectedId)))
    } catch (requestError) {
      setError(getAuthErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} title="Assign ticket">
      <p className="mb-4 text-sm text-muted">Choose an agent to own this customer request.</p>
      {agentError && <p className="mb-4 text-sm text-error" role="alert">{agentError}</p>}
      {error && <p className="mb-4 rounded-lg border border-error/20 bg-error/5 px-3 py-2.5 text-sm text-error" role="alert">{error}</p>}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">Agent</span>
          <select
            className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-secondary focus:ring-4 focus:ring-secondary/10"
            disabled={agentLoading || Boolean(agentError) || agents.length === 0}
            onChange={(event) => setSelectedId(event.target.value)}
            required
            value={selectedId}
          >
            <option disabled value="">{agents.length ? 'Select an agent' : 'No agents available'}</option>
            {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name} · {agent.email}</option>)}
          </select>
        </label>
        <div className="flex justify-end gap-2">
          <button className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-background" onClick={onClose} type="button">Cancel</button>
          <button className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60" disabled={busy || agentLoading || Boolean(agentError) || agents.length === 0} type="submit">
            {busy ? 'Assigning…' : 'Assign ticket'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
