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
                <p className="font-semibold text-foreground">{agent.name}</p>
                <p className="mt-1 text-sm text-muted">{agent.email}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
