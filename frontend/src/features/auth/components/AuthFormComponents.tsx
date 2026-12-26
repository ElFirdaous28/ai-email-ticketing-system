export function FormField({
  label,
  name,
  type = 'text',
  autoComplete,
  error,
  minLength,
}: {
  label: string
  name: string
  type?: string
  autoComplete: string
  error?: string
  minLength?: number
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-foreground" htmlFor={name}>
        {label}
      </label>
      <input
        aria-invalid={Boolean(error)}
        autoComplete={autoComplete}
        className={`w-full rounded-lg border bg-surface px-3.5 py-3 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-secondary focus:ring-4 focus:ring-secondary/10 ${error ? 'border-error' : 'border-border'}`}
        id={name}
        minLength={minLength}
        name={name}
        required
        type={type}
      />
      {error && <p className="mt-1.5 text-xs text-error">{error}</p>}
    </div>
  )
}

export function SubmitButton({ busy, children }: { busy: boolean; children: string }) {
  return (
    <button
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
      disabled={busy}
      type="submit"
    >
      {busy && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {busy ? 'Please wait…' : children}
    </button>
  )
}

export function FormAlert({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p className="rounded-lg border border-error/20 bg-error/5 px-3.5 py-3 text-sm text-error" role="alert">
      {message}
    </p>
  )
}
