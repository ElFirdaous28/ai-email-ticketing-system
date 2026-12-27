import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Mail, RefreshCw, Unplug } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Modal } from '../../../components/ui/Modal'
import { getAuthErrorMessage } from '../../auth/services/authService'
import { gmailService } from '../services/gmailService'
import type { GmailStatus } from '../services/gmailService'

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function GmailSettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [oauthResult] = useState(() => searchParams.get('gmail'))
  const [statusResult, setStatusResult] = useState<{
    key: number
    status: GmailStatus | null
    error: string | null
  } | null>(null)
  const [busy, setBusy] = useState(false)
  const [operationError, setOperationError] = useState<string | null>(null)
  const [notice, setNotice] = useState(
    oauthResult === 'connected' ? 'Gmail was connected successfully.' : null,
  )
  const [disconnectOpen, setDisconnectOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const callbackError = oauthResult === 'denied'
    ? 'Gmail authorization was denied.'
    : oauthResult === 'reconnect_required'
      ? 'Google did not provide a refresh token. Revoke the app authorization in Google and reconnect.'
      : oauthResult && oauthResult !== 'connected'
        ? 'Gmail could not be connected. Please try again.'
        : null

  useEffect(() => {
    if (!searchParams.has('gmail')) return

    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('gmail')
    setSearchParams(nextParams, { replace: true })
  }, [searchParams, setSearchParams])

  useEffect(() => {
    let active = true
    gmailService.status()
      .then((status) => {
        if (active) setStatusResult({ key: refreshKey, status, error: null })
      })
      .catch((requestError: unknown) => {
        if (active) setStatusResult({
          key: refreshKey,
          status: null,
          error: getAuthErrorMessage(requestError),
        })
      })
    return () => {
      active = false
    }
  }, [refreshKey])

  const loading = statusResult?.key !== refreshKey
  const status = statusResult?.status ?? null
  const error = operationError
    ?? (statusResult?.key === refreshKey ? statusResult.error : null)
    ?? callbackError

  async function disconnect() {
    setBusy(true)
    setOperationError(null)
    setNotice(null)
    try {
      await gmailService.disconnect()
      setStatusResult({
        key: refreshKey,
        status: { connected: false, email: null, connected_at: null },
        error: null,
      })
      setNotice('Gmail was disconnected.')
      setDisconnectOpen(false)
    } catch (requestError) {
      setOperationError(getAuthErrorMessage(requestError))
      setDisconnectOpen(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-7 sm:py-10">
      <PageHeader
        description="Manage the shared Gmail connection used to process incoming customer emails."
        eyebrow="Administration"
        title="Gmail integration"
      />
      {error && <p className="mb-5 rounded-xl border border-error/20 bg-error/5 px-4 py-3 text-sm text-error" role="alert">{error}</p>}
      {notice && <p className="mb-5 rounded-xl border border-success/20 bg-success/5 px-4 py-3 text-sm text-success" role="status">{notice}</p>}

      <section className="max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Mail aria-hidden="true" className="size-6" />
            </span>
            <div>
              <h2 className="font-semibold text-foreground">Shared Gmail account</h2>
              {loading ? (
                <p className="mt-1 text-sm text-muted" role="status">Checking connection…</p>
              ) : status?.connected ? (
                <>
                  <p className="mt-1 break-all text-sm text-foreground">{status.email}</p>
                  {status.connected_at && <p className="mt-1 text-xs text-muted">Connected {formatDate(status.connected_at)}</p>}
                </>
              ) : (
                <p className="mt-1 text-sm text-muted">No Gmail account is connected.</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              aria-label="Refresh Gmail status"
              className="rounded-lg border border-border p-2.5 text-muted transition hover:bg-background hover:text-foreground disabled:opacity-50"
              disabled={loading || busy}
              onClick={() => setRefreshKey((current) => current + 1)}
              type="button"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
            </button>
            {status?.connected ? (
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-error/30 px-3.5 py-2.5 text-sm font-semibold text-error transition hover:bg-error/5 disabled:opacity-50"
                disabled={loading || busy}
                onClick={() => setDisconnectOpen(true)}
                type="button"
              >
                <Unplug aria-hidden="true" className="size-4" />
                Disconnect
              </button>
            ) : (
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-50"
                disabled={loading || Boolean(error)}
                onClick={() => window.location.assign(gmailService.connectUrl())}
                type="button"
              >
                <CheckCircle2 aria-hidden="true" className="size-4" />
                Connect Gmail
              </button>
            )}
          </div>
        </div>
        <div className="mt-6 rounded-xl bg-background p-4">
          <p className="text-sm leading-6 text-muted">
            Connecting Gmail grants the application read-only access to the shared inbox. Customer emails are processed into tickets by the backend.
          </p>
        </div>
      </section>

      {disconnectOpen && (
        <Modal onClose={() => setDisconnectOpen(false)} title="Disconnect Gmail">
          <p className="text-sm leading-6 text-muted">
            Disconnect {status?.email ?? 'the shared Gmail account'}? New messages will no longer sync until an administrator reconnects it.
          </p>
          <div className="mt-6 flex justify-end gap-2">
            <button className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-background" disabled={busy} onClick={() => setDisconnectOpen(false)} type="button">Cancel</button>
            <button className="rounded-lg bg-error px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60" disabled={busy} onClick={() => void disconnect()} type="button">
              {busy ? 'Disconnecting…' : 'Disconnect'}
            </button>
          </div>
        </Modal>
      )}
    </section>
  )
}
