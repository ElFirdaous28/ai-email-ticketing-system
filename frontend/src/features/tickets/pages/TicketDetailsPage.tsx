import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, UserRoundCog, Trash2 } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Modal } from '../../../components/ui/Modal'
import { useAuth } from '../../auth/hooks/useAuth'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { AIAnalysis } from '../components/AIAnalysis'
import { AssignAgentModal } from '../components/AssignAgentModal'
import { CustomerEmail } from '../components/CustomerEmail'
import { TicketAdminEditForm } from '../components/TicketAdminEditForm'
import { TicketPriorityBadge } from '../components/TicketPriorityBadge'
import { TicketStatusBadge } from '../components/TicketStatusBadge'
import { TicketStatusForm } from '../components/TicketStatusForm'
import { useTicket } from '../hooks/useTickets'
import { ticketService } from '../services/ticketService'
import type { TicketStatus, TicketUpdatePayload } from '../types/ticket.types'

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function TicketDetailsPage() {
  const { ticketId } = useParams()
  const parsedId = Number(ticketId)
  const id = Number.isSafeInteger(parsedId) && parsedId > 0 ? parsedId : null
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const navigate = useNavigate()
  const { ticket, loading, error, setTicket } = useTicket(id)
  const [busy, setBusy] = useState(false)
  const [mutationError, setMutationError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [assignmentOpen, setAssignmentOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  async function saveCommonFields(status: TicketStatus, suggestedReply: string) {
    if (!ticket) return
    setBusy(true)
    setMutationError(null)
    setNotice(null)
    try {
      setTicket(await ticketService.update(ticket.id, { status, suggested_reply: suggestedReply }))
      setNotice('Ticket updates saved.')
    } catch (requestError) {
      setMutationError(getAuthErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function saveAdminFields(payload: TicketUpdatePayload) {
    if (!ticket) return
    setBusy(true)
    setMutationError(null)
    setNotice(null)
    try {
      setTicket(await ticketService.update(ticket.id, payload))
      setEditing(false)
      setNotice('Ticket details updated.')
    } catch (requestError) {
      setMutationError(getAuthErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  async function deleteTicket() {
    if (!ticket) return
    setBusy(true)
    setMutationError(null)
    try {
      await ticketService.delete(ticket.id)
      navigate('/tickets', { replace: true })
    } catch (requestError) {
      setMutationError(getAuthErrorMessage(requestError))
      setDeleteOpen(false)
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <section className="mx-auto max-w-7xl px-4 py-10 sm:px-7"><p className="text-sm text-muted" role="status">Loading ticket…</p></section>
  }

  if (!ticket) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-7">
        <PageHeader eyebrow="Tickets" title="Ticket unavailable" />
        <p className="mb-5 text-sm text-error" role="alert">{error ?? 'This ticket could not be found.'}</p>
        <Link className="text-sm font-semibold text-primary hover:underline" to="/tickets">Back to tickets</Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-10">
      <Link className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary" to="/tickets">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to tickets
      </Link>
      <PageHeader
        description={`Ticket #${ticket.id} · ${ticket.customer_email} · Created ${formatDate(ticket.created_at)}`}
        eyebrow="Ticket details"
        title={ticket.email_subject}
      />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <TicketStatusBadge status={ticket.status} />
          <TicketPriorityBadge priority={ticket.priority} />
          <span className="text-sm text-muted">Assigned to {ticket.user?.name ?? 'Unassigned'}</span>
        </div>
        {isAdmin && (
          <div className="flex flex-wrap gap-2">
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface"
              onClick={() => setAssignmentOpen(true)}
              type="button"
            >
              <UserRoundCog aria-hidden="true" className="size-4" />
              Assign agent
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface"
              onClick={() => setEditing((current) => !current)}
              type="button"
            >
              <Pencil aria-hidden="true" className="size-4" />
              {editing ? 'Cancel edit' : 'Edit details'}
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-lg border border-error/30 px-3 py-2 text-sm font-medium text-error transition hover:bg-error/5"
              onClick={() => setDeleteOpen(true)}
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      {(mutationError || notice) && (
        <p className={`mb-5 rounded-xl border px-4 py-3 text-sm ${mutationError ? 'border-error/20 bg-error/5 text-error' : 'border-success/20 bg-success/5 text-success'}`} role={mutationError ? 'alert' : 'status'}>
          {mutationError ?? notice}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">
        <div className="space-y-5">
          {editing && isAdmin ? (
            <TicketAdminEditForm
              busy={busy}
              error={mutationError}
              onCancel={() => {
                setEditing(false)
                setMutationError(null)
              }}
              onSave={(payload) => void saveAdminFields(payload)}
              ticket={ticket}
            />
          ) : (
            <>
              <CustomerEmail ticket={ticket} />
              <AIAnalysis ticket={ticket} />
            </>
          )}
        </div>
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-sm font-semibold text-foreground">Assignment</h2>
            <p className="mt-2 text-sm text-muted">{ticket.user?.name ?? 'No agent assigned'}</p>
            {ticket.user?.email && <p className="mt-1 break-all text-xs text-muted">{ticket.user.email}</p>}
          </div>
          <TicketStatusForm
            busy={busy}
            key={`${ticket.id}:${ticket.status}:${ticket.suggested_reply ?? ''}`}
            onSave={(status, suggestedReply) => void saveCommonFields(status, suggestedReply)}
            ticket={ticket}
          />
        </div>
      </div>

      {assignmentOpen && (
        <AssignAgentModal
          onAssigned={(updatedTicket) => {
            setTicket(updatedTicket)
            setAssignmentOpen(false)
            setNotice('Ticket assigned successfully.')
            setMutationError(null)
          }}
          onClose={() => setAssignmentOpen(false)}
          ticket={ticket}
        />
      )}
      {deleteOpen && (
        <Modal onClose={() => setDeleteOpen(false)} title="Delete ticket">
          <p className="text-sm leading-6 text-muted">
            Delete “{ticket.email_subject}”? This action cannot be undone.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-background" disabled={busy} onClick={() => setDeleteOpen(false)} type="button">
              Cancel
            </button>
            <button className="rounded-lg bg-error px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60" disabled={busy} onClick={() => void deleteTicket()} type="button">
              {busy ? 'Deleting…' : 'Delete ticket'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
