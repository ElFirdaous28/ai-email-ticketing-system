import { Menu } from 'lucide-react'
import { ThemeToggle } from '../ui/ThemeToggle'
import { useAuth } from '../../features/auth/hooks/useAuth'

type HeaderProps = {
  onMobileMenuOpen: () => void
}

export function Header({ onMobileMenuOpen }: HeaderProps) {
  const { user } = useAuth()
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'U'

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur sm:px-7">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-muted transition hover:bg-background hover:text-foreground lg:hidden"
          onClick={onMobileMenuOpen}
          type="button"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
        <p className="truncate text-sm font-semibold text-foreground sm:text-base">Support workspace</p>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <ThemeToggle />
        <div className="hidden items-center gap-3 border-l border-border pl-4 sm:flex">
          <span className="grid size-9 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
            {initial}
          </span>
          <div className="max-w-40">
            <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
            <p className="truncate text-xs text-muted">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  )
}
