import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <main className="flex min-h-screen bg-background">
      <aside className="relative hidden w-[46%] overflow-hidden bg-primary px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-28 size-[28rem] rounded-full border border-white/10" />
        <div className="absolute -bottom-44 -left-28 size-[34rem] rounded-full border border-white/10" />
        <Link className="relative flex items-center gap-3 font-bold tracking-tight" to="/login">
          <span className="grid size-10 place-items-center rounded-xl bg-white/15 text-lg">T</span>
          <span className="text-lg">TicketFlow</span>
        </Link>
        <div className="relative max-w-lg pb-12">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-white/60">
            Support, in sync
          </p>
          <h2 className="text-4xl font-semibold leading-tight">
            Every conversation deserves a thoughtful response.
          </h2>
          <p className="mt-5 max-w-md leading-7 text-white/70">
            Bring your support workflow together and make every customer feel heard.
          </p>
        </div>
        <p className="relative text-xs text-white/50">A calmer way to manage support.</p>
      </aside>

      <section className="flex flex-1 items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <Link className="mb-10 flex items-center gap-3 font-bold tracking-tight text-primary lg:hidden" to="/login">
            <span className="grid size-10 place-items-center rounded-xl bg-primary text-lg text-white">T</span>
            <span className="text-lg">TicketFlow</span>
          </Link>
          <div className="mb-8">
            <p className="mb-2 text-sm font-semibold text-secondary">WELCOME TO TICKETFLOW</p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted">{subtitle}</p>
          </div>
          {children}
          <div className="mt-7 text-center text-sm text-muted">{footer}</div>
          <p className="mt-12 text-center text-xs text-muted">Secure session · Your account is protected</p>
        </div>
      </section>
    </main>
  )
}
