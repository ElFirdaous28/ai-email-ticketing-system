import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../layouts/AuthLayout'
import { FormAlert, FormField, SubmitButton } from '../components/AuthFormComponents'
import { getAuthErrorMessage, getAuthValidationErrors } from '../services/authService'
import { useAuth } from '../hooks/useAuth'

export function RegisterPage() {
  const { user, isLoading, register } = useAuth()
  const navigate = useNavigate()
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
      await register({
        name: String(form.get('name')),
        email: String(form.get('email')),
        password: String(form.get('password')),
        password_confirmation: String(form.get('password_confirmation')),
      })
      navigate('/', { replace: true })
    } catch (error) {
      setErrors(getAuthValidationErrors(error))
      setMessage(getAuthErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      footer={<>Already have an account? <Link className="font-semibold text-primary hover:text-secondary" to="/login">Sign in</Link></>}
      subtitle="Create an account to get your support workspace started."
      title="Create your account"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <FormAlert message={message} />
        <FormField autoComplete="name" error={errors.name} label="Full name" name="name" />
        <FormField autoComplete="email" error={errors.email} label="Work email" name="email" type="email" />
        <FormField autoComplete="new-password" error={errors.password} label="Password" name="password" type="password" />
        <FormField autoComplete="new-password" error={errors.password_confirmation} label="Confirm password" name="password_confirmation" type="password" />
        <p className="text-xs leading-5 text-muted">Use at least 8 characters. By continuing, you agree to keep your account secure.</p>
        <div className="pt-1"><SubmitButton busy={busy}>Create account</SubmitButton></div>
      </form>
    </AuthLayout>
  )
}
