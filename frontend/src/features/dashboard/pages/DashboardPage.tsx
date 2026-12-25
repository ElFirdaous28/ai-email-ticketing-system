import { useAuth } from '../../auth/hooks/useAuth'

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
      <div className="rounded-2xl border border-border bg-surface p-8 shadow-xl shadow-primary/5 sm:p-10">
        <p className="text-sm font-semibold text-secondary">YOUR WORKSPACE</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">You’re signed in, {user?.name}.</h1>
        <p className="mt-3 max-w-xl leading-7 text-muted">
          Your account session is active. This protected page will remain available when you refresh, and signing out will end your session.
        </p>
        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">
          <span className="size-1.5 rounded-full bg-success" />
          Session active
        </div>
      </div>
    </section>
  )
}
