import { useState } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../../../components/ui/ThemeToggle'
import { useAuth } from '../../auth/hooks/useAuth'
import { getAuthErrorMessage } from '../../auth/services/authService'

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  async function handleLogout() {
    setBusy(true)
    setError(null)
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (logoutError) {
      setError(getAuthErrorMessage(logoutError))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link className="flex items-center gap-3 font-bold tracking-tight text-primary" to="/">
            <span className="grid size-9 place-items-center rounded-xl bg-primary text-white">T</span>
            TicketFlow
          </Link>
          <div className="flex items-center gap-4">
            {user?.role === 'admin' && (
              <Link
                className="rounded-lg border border-border px-3.5 py-2 text-sm font-semibold text-foreground transition hover:bg-background"
                to="/admin/agents"
              >
                Manage agents
              </Link>
            )}
            <ThemeToggle />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-foreground">{user?.name}</p>
              <p className="text-xs text-muted">{user?.email}</p>
            </div>
            <button
              className="rounded-lg border border-border px-3.5 py-2 text-sm font-semibold text-foreground transition hover:bg-background disabled:opacity-60"
              disabled={busy}
              onClick={() => void handleLogout()}
              type="button"
            >
              {busy ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      </header>
      {error && (
        <div className="mx-auto mt-5 max-w-6xl px-5 sm:px-8">
          <p className="rounded-lg border border-error/20 bg-error/5 px-4 py-3 text-sm text-error" role="alert">{error}</p>
        </div>
      )}
      <Outlet />
    </main>
  )
}
