import { Link } from 'react-router-dom'
import { Activity, CircleCheck, CircleDot, Flame, Ticket } from 'lucide-react'

type StatsCardsProps = {
  stats: {
    total: number
    open: number
    inProgress: number
    resolved: number
    highPriority: number
  }
}

const cards = [
  { key: 'total', label: 'Total tickets', icon: Ticket, href: '/tickets', color: 'text-primary', background: 'bg-primary/10' },
  { key: 'open', label: 'Open', icon: CircleDot, href: '/tickets?status=open', color: 'text-warning', background: 'bg-warning/10' },
  { key: 'inProgress', label: 'In progress', icon: Activity, href: '/tickets?status=in_progress', color: 'text-info', background: 'bg-info/10' },
  { key: 'resolved', label: 'Resolved', icon: CircleCheck, href: '/tickets?status=resolved', color: 'text-success', background: 'bg-success/10' },
  { key: 'highPriority', label: 'High priority', icon: Flame, href: '/tickets?priority=high', color: 'text-error', background: 'bg-error/10' },
] as const

export function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map(({ key, label, icon: Icon, href, color, background }) => (
        <Link
          className="rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-md"
          key={key}
          to={href}
        >
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-muted">{label}</p>
            <span className={`grid size-9 place-items-center rounded-xl ${background}`}>
              <Icon aria-hidden="true" className={`size-[18px] ${color}`} />
            </span>
          </div>
          <p className="mt-4 text-3xl font-semibold tracking-tight text-foreground">{stats[key]}</p>
        </Link>
      ))}
    </div>
  )
}
