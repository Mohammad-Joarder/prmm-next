'use client'

import { useState, useEffect } from 'react'
import { Play, Clock } from 'lucide-react'
import { apiEndpoints } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'

const METHOD_COLORS: Record<string, string> = {
  GET: 'bg-info/10 text-info border border-info/30',
  POST: 'bg-positive/10 text-positive border border-positive/30',
  PUT: 'bg-warning/10 text-warning border border-warning/30',
  DELETE: 'bg-negative/10 text-negative border border-negative/30',
  PATCH: 'bg-warning/10 text-warning border border-warning/30',
}

function syntaxHighlight(json: string): React.ReactNode[] {
  const lines = json.split('\n')
  return lines.map((line, i) => {
    const highlighted = line
      .replace(/("[\w_]+")(\s*:)/g, '<span class="text-warning">$1</span>$2')
      .replace(/:\s*("([^"]*)")/g, ': <span class="text-positive">$1</span>')
      .replace(/:\s*(\d+\.?\d*)/g, ': <span class="text-info">$1</span>')
      .replace(/:\s*(true|false)/g, ': <span class="text-[var(--brand)]">$1</span>')
      .replace(/:\s*(null)/g, ': <span class="text-[var(--text-muted)]">$1</span>')
    return <span key={i} className="block" dangerouslySetInnerHTML={{ __html: highlighted }} />
  })
}

export default function SandboxPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [selectedKey, setSelectedKey] = useState<string>('create-campaign')
  const [merchantId, setMerchantId] = useState('mch_8841200')
  const [requestBody, setRequestBody] = useState('')
  const [responseBody, setResponseBody] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [latency, setLatency] = useState<number | null>(null)
  const [statusCode, setStatusCode] = useState<number | null>(null)

  const selectedEp = apiEndpoints.find(ep => ep.key === selectedKey)

  useEffect(() => {
    if (selectedEp?.requestBody) { setRequestBody(selectedEp.requestBody) } else { setRequestBody('') }
    setResponseBody(null); setLatency(null); setStatusCode(null)
  }, [selectedKey, selectedEp?.requestBody])

  function handleSend() {
    if (!selectedEp) return
    setLoading(true); setResponseBody(null); setLatency(null); setStatusCode(null)
    const start = Date.now()
    const delay = 500 + Math.floor(Math.random() * 200)
    setTimeout(() => {
      setLatency(Date.now() - start); setStatusCode(200); setResponseBody(selectedEp.responseBody); setLoading(false)
    }, delay)
  }

  const hasBody = selectedEp?.method === 'POST' || selectedEp?.method === 'PUT' || selectedEp?.method === 'PATCH'

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-8 py-6">
        <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.agency.sandboxTitle}</h1>
        <p className="text-[var(--text-secondary)] text-sm mt-1">{tl.agency.sandboxSub}</p>
      </div>

      {/* Two-column layout */}
      <div className="flex h-[calc(100vh-130px)]">
        {/* Left: request panel */}
        <div className="w-2/5 border-r border-[var(--border-subtle)] bg-[var(--surface-1)] p-6 overflow-y-auto flex flex-col gap-5">
          <div>
            <label className="block text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2">{tl.agency.endpointSelect}</label>
            <select
              value={selectedKey}
              onChange={e => setSelectedKey(e.target.value)}
              className="w-full bg-[var(--surface-0)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-[var(--brand)] font-mono"
            >
              {apiEndpoints.map(ep => (
                <option key={ep.key} value={ep.key}>{ep.method} {ep.path}</option>
              ))}
            </select>
          </div>

          {selectedEp && (
            <div className="bg-[var(--surface-0)] border border-[var(--border-subtle)] rounded-xl px-4 py-3">
              <div className="flex items-center gap-2 mb-1.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-mono font-semibold ${METHOD_COLORS[selectedEp.method]}`}>{selectedEp.method}</span>
                <code className="font-mono text-xs text-[var(--text-secondary)]">{selectedEp.path}</code>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{selectedEp.description}</p>
              <div className="mt-2">
                <code className="text-xs bg-[var(--surface-3)] border border-[var(--border-subtle)] text-info px-2 py-0.5 rounded font-mono">scope: {selectedEp.scope}</code>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2">{tl.agency.merchantId}</label>
            <input
              type="text"
              value={merchantId}
              onChange={e => setMerchantId(e.target.value)}
              placeholder="mch_XXXXXXX"
              className="w-full bg-[var(--surface-0)] border border-[var(--border-default)] text-[var(--text-primary)] font-mono text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-[var(--brand)] placeholder:text-[var(--text-muted)]"
            />
          </div>

          {hasBody && (
            <div className="flex-1 flex flex-col">
              <label className="block text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2">{tl.agency.requestBody}</label>
              <textarea
                value={requestBody}
                onChange={e => setRequestBody(e.target.value)}
                rows={12}
                spellCheck={false}
                className="flex-1 w-full bg-[var(--surface-0)] border border-[var(--border-default)] text-[var(--text-secondary)] font-mono text-xs px-4 py-3 rounded-xl focus:outline-none focus:border-[var(--brand)] resize-none leading-5"
              />
            </div>
          )}

          <button
            onClick={handleSend}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {tl.agency.sending}
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                {tl.agency.sendRequest}
              </>
            )}
          </button>
        </div>

        {/* Right: response panel */}
        <div className="flex-1 bg-[var(--surface-0)] p-6 overflow-y-auto flex flex-col gap-4">
          {statusCode !== null && latency !== null && (
            <div className="flex items-center gap-4 animate-fade-in">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-positive/10 text-positive border border-positive/30 text-xs font-mono font-semibold">
                {statusCode} OK
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)] text-xs font-mono">
                <Clock className="w-3.5 h-3.5" />
                {latency} ms
              </span>
            </div>
          )}

          <div className="flex-1">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-3">{tl.agency.response}</p>
            <pre className="font-mono text-xs bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl p-5 min-h-[400px] leading-5 overflow-x-auto">
              {loading ? (
                <span className="text-[var(--text-muted)] animate-pulse">{tl.common.loading}</span>
              ) : responseBody ? (
                syntaxHighlight(responseBody)
              ) : (
                <span className="text-[var(--text-muted)]">{tl.agency.responsePlaceholder}</span>
              )}
            </pre>
          </div>

          {selectedEp?.params && selectedEp.params.length > 0 && !responseBody && (
            <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl p-4 animate-fade-in">
              <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2">{tl.agency.parameters}</p>
              <div className="space-y-1.5">
                {selectedEp.params.map(p => (
                  <div key={p.name} className="flex items-center gap-3 text-xs">
                    <code className="font-mono text-[var(--text-primary)]">{p.name}</code>
                    <span className="text-[var(--text-muted)] font-mono">{p.in}</span>
                    {p.required && <span className="text-[var(--brand)] text-xs">req</span>}
                    <span className="text-[var(--text-muted)]">{p.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
