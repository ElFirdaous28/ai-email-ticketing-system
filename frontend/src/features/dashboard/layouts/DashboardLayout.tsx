import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Header } from '../../../components/layout/Header'
import { Sidebar } from '../../../components/layout/Sidebar'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { useAuth } from '../../auth/hooks/useAuth'

export function DashboardLayout() {
  const { logout } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [collapsed, setCollapsed] = useState(
    () => window.localStorage.getItem('sidebar-collapsed') === 'true',
  )
  const [mobileOpen, setMobileOpen] = useState(false)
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

  function toggleCollapsed() {
    const next = !collapsed
    setCollapsed(next)
    window.localStorage.setItem('sidebar-collapsed', String(next))
  }

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        busy={busy}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCollapsedChange={toggleCollapsed}
        onLogout={() => void handleLogout()}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="min-w-0 flex-1">
        <Header
          onMobileMenuOpen={() => setMobileOpen(true)}
        />
        {error && (
          <div className="px-4 pt-5 sm:px-7">
            <p className="rounded-xl border border-error/20 bg-error/5 px-4 py-3 text-sm text-error" role="alert">{error}</p>
          </div>
        )}
        <Outlet />
      </div>
    </div>
  )
}
