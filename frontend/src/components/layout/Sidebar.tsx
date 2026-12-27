import { NavLink } from 'react-router-dom'
import { ChevronLeft, ChevronRight, LayoutDashboard, LogOut, Mail, Ticket, UsersRound, X } from 'lucide-react'
import { useAuth } from '../../features/auth/hooks/useAuth'

function navItemClass(isActive: boolean, collapsed: boolean) {
  return `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
    isActive
      ? 'bg-primary/10 text-primary'
      : 'text-muted hover:bg-background hover:text-foreground'
  } ${collapsed ? 'lg:justify-center lg:px-2' : ''}`
}

type SidebarProps = {
  busy: boolean
  collapsed: boolean
  mobileOpen: boolean
  onCollapsedChange: () => void
  onLogout: () => void
  onMobileClose: () => void
}

export function Sidebar({
  busy,
  collapsed,
  mobileOpen,
  onCollapsedChange,
  onLogout,
  onMobileClose,
}: SidebarProps) {
  const { user } = useAuth()

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/tickets', label: 'Tickets', icon: Ticket, end: false },
    ...(user?.role === 'admin'
      ? [
          { to: '/admin/gmail', label: 'Gmail', icon: Mail, end: false },
          { to: '/admin/agents', label: 'Manage agents', icon: UsersRound, end: false },
        ]
      : []),
  ]

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={onMobileClose}
          type="button"
        />
      )}
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } ${collapsed ? 'lg:w-19' : 'lg:w-64'}`}
      >
        <div className={`flex h-18 items-center border-b border-border px-5 ${collapsed ? 'lg:justify-center lg:px-0' : 'justify-between'}`}>
          <NavLink
            aria-label="TicketFlow home"
            className="flex min-w-0 items-center gap-3"
            onClick={onMobileClose}
            to="/"
          >
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-lg font-bold text-white ${collapsed ? 'lg:size-9' : ''}`}>
              T
            </span>
            <span className={`truncate text-base font-bold tracking-tight text-foreground ${collapsed ? 'lg:hidden' : ''}`}>
              TicketFlow
            </span>
          </NavLink>
          <button
            aria-label="Close navigation menu"
            className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-foreground lg:hidden"
            onClick={onMobileClose}
            type="button"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-6">
          <p className={`mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted ${collapsed ? 'lg:sr-only' : ''}`}>
            Workspace
          </p>
          <button
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-pressed={collapsed}
            className={`${navItemClass(false, collapsed)} hidden lg:flex`}
            onClick={onCollapsedChange}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            type="button"
          >
            {collapsed
              ? <ChevronRight aria-hidden="true" className="size-4.5 shrink-0" />
              : <ChevronLeft aria-hidden="true" className="size-4.5 shrink-0" />}
            <span className={collapsed ? 'lg:hidden' : ''}>
              {collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            </span>
          </button>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              aria-label={collapsed ? label : undefined}
              className={({ isActive }) => navItemClass(isActive, collapsed)}
              end={end}
              key={to}
              onClick={onMobileClose}
              title={collapsed ? label : undefined}
              to={to}
            >
              <Icon aria-hidden="true" className="size-4.5 shrink-0" />
              <span className={collapsed ? 'lg:hidden' : ''}>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <button
            aria-label="Sign out"
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60 ${collapsed ? 'lg:justify-center lg:px-2' : ''}`}
            disabled={busy}
            onClick={onLogout}
            title={collapsed ? 'Sign out' : undefined}
            type="button"
          >
            <LogOut aria-hidden="true" className="size-4.5 shrink-0" />
            <span className={collapsed ? 'lg:hidden' : ''}>
              {busy ? 'Signing out…' : 'Sign out'}
            </span>
          </button>
        </div>
      </aside>
    </>
  )
}
