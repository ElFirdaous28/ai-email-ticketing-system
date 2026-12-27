import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/hooks/useAuth'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { PageHeader } from '../../../components/layout/PageHeader'
import { RecentTickets } from '../components/RecentTickets'
import { StatsCards } from '../components/StatsCards'
import { dashboardService } from '../services/dashboardService'
import type { DashboardOverview } from '../services/dashboardService'

export function DashboardPage() {
  const { user } = useAuth()
  const [refreshKey, setRefreshKey] = useState(0)
  const [result, setResult] = useState<{
    key: number
    overview: DashboardOverview | null
    error: string | null
  } | null>(null)

  useEffect(() => {
    let active = true
    dashboardService.getOverview()
      .then((overview) => {
        if (active) setResult({ key: refreshKey, overview, error: null })
      })
      .catch((requestError: unknown) => {
        if (active) setResult({
          key: refreshKey,
          overview: null,
          error: getAuthErrorMessage(requestError),
        })
      })
    return () => {
      active = false
    }
  }, [refreshKey])

  const currentResult = result?.key === refreshKey ? result : null
  const overview = currentResult?.overview ?? null
  const error = currentResult?.error ?? null
  const loading = currentResult === null

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-10">
      <PageHeader
        description="A live overview of the tickets in your support workspace."
        eyebrow="Overview"
        title={`Welcome back${user?.name ? `, ${user.name}` : ''}`}
      />
      {error && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/20 bg-error/5 px-4 py-3">
          <p className="text-sm text-error" role="alert">{error}</p>
          <button className="text-sm font-semibold text-error hover:underline" onClick={() => setRefreshKey((current) => current + 1)} type="button">Retry</button>
        </div>
      )}
      {loading ? (
        <div className="rounded-2xl border border-border bg-surface px-5 py-12 text-center text-sm text-muted" role="status">Loading dashboard…</div>
      ) : overview ? (
        <>
          <StatsCards stats={overview} />
          <RecentTickets tickets={overview.recentTickets} />
        </>
      ) : null}
    </section>
  )
}
