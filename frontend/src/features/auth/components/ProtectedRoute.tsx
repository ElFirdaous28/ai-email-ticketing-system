import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export function ProtectedRoute() {
  const { user, isLoading, authError, refreshUser } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <div className="flex items-center gap-3 text-sm font-medium text-muted" role="status">
          <span className="size-5 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
          Checking your session…
        </div>
      </main>
    )
  }

  if (authError) {
    return (
      <main className="grid min-h-screen place-items-center px-6">
        <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-xl shadow-primary/5">
          <p className="text-sm font-semibold text-error">{authError}</p>
          <button
            className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => void refreshUser()}
            type="button"
          >
            Try again
          </button>
        </section>
      </main>
    )
  }

  return user ? <Outlet /> : <Navigate replace state={{ from: location.pathname }} to="/login" />
}
