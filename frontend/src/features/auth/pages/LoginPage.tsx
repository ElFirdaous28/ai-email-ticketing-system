import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../layouts/AuthLayout'
import { FormAlert, FormField, SubmitButton } from '../components/AuthFormComponents'
import { getAuthErrorMessage, getAuthValidationErrors } from '../services/authService'
import { useAuth } from '../hooks/useAuth'

export function LoginPage() {
  const { user, isLoading, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (isLoading) return null
  if (user) return <Navigate replace to="/" />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    setErrors({})

    const form = new FormData(event.currentTarget)
    try {
      await login({
        email: String(form.get('email')),
        password: String(form.get('password')),
      })
      const destination = (location.state as { from?: string } | null)?.from ?? '/'
      navigate(destination, { replace: true })
    } catch (error) {
      setErrors(getAuthValidationErrors(error))
      setMessage(getAuthErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      footer={<>New to TicketFlow? <Link className="font-semibold text-primary hover:text-secondary" to="/register">Create an account</Link></>}
      subtitle="Sign in to pick up where your team left off."
      title="Welcome back"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <FormAlert message={message} />
        <FormField autoComplete="email" error={errors.email} label="Work email" name="email" type="email" />
        <FormField autoComplete="current-password" error={errors.password} label="Password" name="password" type="password" />
        <div className="pt-1"><SubmitButton busy={busy}>Sign in</SubmitButton></div>
      </form>
    </AuthLayout>
  )
}
