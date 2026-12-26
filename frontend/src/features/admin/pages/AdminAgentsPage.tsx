import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { FormAlert, FormField, SubmitButton } from '../../auth/components/AuthFormComponents'
import { getAuthErrorMessage, getAuthValidationErrors } from '../../auth/services/authService'
import { agentService } from '../services/agentService'
import type { Agent } from '../services/agentService'

export function AdminAgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loadError, setLoadError] = useState<string | null>(null)
  const [editingAgentId, setEditingAgentId] = useState<number | null>(null)
  const [editMessage, setEditMessage] = useState<string | null>(null)
  const [editErrors, setEditErrors] = useState<Record<string, string>>({})
  const [accountMessage, setAccountMessage] = useState<string | null>(null)
  const [accountSuccess, setAccountSuccess] = useState<string | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)

  useEffect(() => {
    agentService.list()
      .then(setAgents)
      .catch((error: unknown) => setLoadError(getAuthErrorMessage(error)))
      .finally(() => setIsLoading(false))
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    setSuccess(null)
    setErrors({})

    const form = event.currentTarget
    const values = new FormData(form)
    try {
      await agentService.create({
        name: String(values.get('name')),
        email: String(values.get('email')),
        password: String(values.get('password')),
        password_confirmation: String(values.get('password_confirmation')),
      })
      form.reset()
      setSuccess('Agent account created successfully.')
      try {
        setAgents(await agentService.list())
        setLoadError(null)
      } catch (error) {
        setLoadError(`Account created, but the agent list could not be refreshed. ${getAuthErrorMessage(error)}`)
      }
    } catch (error) {
      setErrors(getAuthValidationErrors(error))
      setMessage(getAuthErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>, agent: Agent) {
    event.preventDefault()
    setBusy(true)
    setEditMessage(null)
    setEditErrors({})
    setAccountSuccess(null)

    const values = new FormData(event.currentTarget)
    const password = String(values.get('password') ?? '')
    const updatedAgent = {
      name: String(values.get('name')),
      email: String(values.get('email')),
      ...(password
        ? {
            password,
            password_confirmation: String(values.get('password_confirmation')),
          }
        : {}),
    }

    try {
      const updated = await agentService.update(agent.id, updatedAgent)
      setAgents((current) => current.map((item) => item.id === agent.id ? updated : item))
      setEditingAgentId(null)
      setAccountSuccess('Agent account updated successfully.')
    } catch (error) {
      setEditErrors(getAuthValidationErrors(error))
      setEditMessage(getAuthErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(agent: Agent) {
    setBusy(true)
    setAccountMessage(null)
    setAccountSuccess(null)

    try {
      await agentService.delete(agent.id)
      setAgents((current) => current.filter((item) => item.id !== agent.id))
      setPendingDeleteId(null)
      setAccountSuccess('Agent account deleted successfully.')
    } catch (error) {
      setAccountMessage(getAuthErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="rounded-2xl border border-border bg-surface p-7 shadow-xl shadow-primary/5">
        <p className="text-sm font-semibold text-secondary">ADMINISTRATION</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">Manage agents</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Create an agent account for a team member.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <FormAlert message={message} />
          {success && <p className="text-sm font-medium text-success" role="status">{success}</p>}
          <FormField autoComplete="name" error={errors.name} label="Full name" name="name" />
          <FormField autoComplete="email" error={errors.email} label="Work email" name="email" type="email" />
          <FormField autoComplete="new-password" error={errors.password} label="Password (at least 12 characters)" minLength={12} name="password" type="password" />
          <FormField autoComplete="new-password" error={errors.password_confirmation} label="Confirm password" minLength={12} name="password_confirmation" type="password" />
          <SubmitButton busy={busy}>Create agent</SubmitButton>
        </form>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-7 shadow-xl shadow-primary/5">
        <h2 className="text-xl font-semibold text-foreground">Agent accounts</h2>
        {accountMessage && <div className="mt-5"><FormAlert message={accountMessage} /></div>}
        {accountSuccess && <p className="mt-5 text-sm font-medium text-success" role="status">{accountSuccess}</p>}
        {isLoading ? (
          <p className="mt-5 text-sm text-muted" role="status">Loading agents…</p>
        ) : loadError ? (
          <p className="mt-5 text-sm text-error" role="alert">{loadError}</p>
        ) : agents.length === 0 ? (
          <p className="mt-5 text-sm text-muted">No agents have been created yet.</p>
        ) : (
          <ul className="mt-5 divide-y divide-border">
            {agents.map((agent) => (
              <li className="py-4 first:pt-0 last:pb-0" key={agent.id}>
                {editingAgentId === agent.id ? (
                  <form className="space-y-3" onSubmit={(event) => handleUpdate(event, agent)}>
                    <FormAlert message={editMessage} />
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground" htmlFor={`agent-name-${agent.id}`}>Full name</label>
                      <input autoComplete="name" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground" defaultValue={agent.name} id={`agent-name-${agent.id}`} name="name" required />
                      {editErrors.name && <p className="mt-1 text-xs text-error">{editErrors.name}</p>}
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground" htmlFor={`agent-email-${agent.id}`}>Work email</label>
                      <input autoComplete="email" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground" defaultValue={agent.email} id={`agent-email-${agent.id}`} name="email" required type="email" />
                      {editErrors.email && <p className="mt-1 text-xs text-error">{editErrors.email}</p>}
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground" htmlFor={`agent-password-${agent.id}`}>New password (optional)</label>
                      <input autoComplete="new-password" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground" id={`agent-password-${agent.id}`} minLength={12} name="password" type="password" />
                      {editErrors.password && <p className="mt-1 text-xs text-error">{editErrors.password}</p>}
                    </div>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-foreground" htmlFor={`agent-password-confirmation-${agent.id}`}>Confirm new password</label>
                      <input autoComplete="new-password" className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground" id={`agent-password-confirmation-${agent.id}`} minLength={12} name="password_confirmation" type="password" />
                      {editErrors.password_confirmation && <p className="mt-1 text-xs text-error">{editErrors.password_confirmation}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-60" disabled={busy} type="submit">
                        {busy ? 'Saving…' : 'Save changes'}
                      </button>
                      <button className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground" disabled={busy} onClick={() => setEditingAgentId(null)} type="button">
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-foreground">{agent.name}</p>
                        <p className="mt-1 text-sm text-muted">{agent.email}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground"
                          disabled={busy}
                          onClick={() => {
                            setEditingAgentId(agent.id)
                            setPendingDeleteId(null)
                            setEditMessage(null)
                            setEditErrors({})
                          }}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="rounded-lg border border-error/30 px-3 py-2 text-sm font-medium text-error"
                          disabled={busy}
                          onClick={() => {
                            setPendingDeleteId(agent.id)
                            setAccountMessage(null)
                          }}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    {pendingDeleteId === agent.id && (
                      <div className="mt-3 rounded-lg border border-border p-3">
                        <p className="text-sm text-foreground">Delete this agent? Agents with assigned tickets cannot be deleted.</p>
                        <div className="mt-3 flex gap-2">
                          <button
                            className="rounded-lg bg-error px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
                            disabled={busy}
                            onClick={() => handleDelete(agent)}
                            type="button"
                          >
                            {busy ? 'Deleting…' : 'Confirm delete'}
                          </button>
                          <button
                            className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground"
                            disabled={busy}
                            onClick={() => setPendingDeleteId(null)}
                            type="button"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
