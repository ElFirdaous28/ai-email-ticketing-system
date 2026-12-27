import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

type SuggestedReplyProps = {
  value: string
  onChange: (value: string) => void
}

export function SuggestedReply({ value, onChange }: SuggestedReplyProps) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState<string | null>(null)

  async function copyReply() {
    setCopied(false)
    setCopyError(null)
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      setCopyError('Could not copy the reply. Select and copy the text instead.')
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label className="text-sm font-semibold text-foreground" htmlFor="suggested-reply">Suggested reply</label>
        <button
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:bg-background hover:text-foreground disabled:opacity-50"
          disabled={!value}
          onClick={() => void copyReply()}
          type="button"
        >
          {copied ? <Check aria-hidden="true" className="size-3.5" /> : <Copy aria-hidden="true" className="size-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <textarea
        className="min-h-40 w-full resize-y rounded-xl border border-border bg-background px-3.5 py-3 text-sm leading-6 text-foreground outline-none focus:border-secondary focus:ring-4 focus:ring-secondary/10"
        id="suggested-reply"
        onChange={(event) => onChange(event.target.value)}
        placeholder="No suggested reply is available."
        value={value}
      />
      {copyError && <p className="mt-1 text-xs text-error" role="alert">{copyError}</p>}
    </div>
  )
}
