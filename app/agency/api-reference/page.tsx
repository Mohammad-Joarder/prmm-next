'use client'

import { useState } from 'react'
import { ChevronRight, Layers } from 'lucide-react'
import { apiEndpoints } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import type { ApiEndpoint } from '@/lib/types'
import Link from 'next/link'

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

function JsonBlock({ code }: { code: string }) {
  return (
    <pre className="font-mono text-xs bg-[var(--surface-0)] border border-[var(--border-subtle)] rounded-xl p-4 overflow-x-auto leading-5">
      {syntaxHighlight(code)}
    </pre>
  )
}

function EndpointDetail({ ep, tl }: { ep: ApiEndpoint; tl: ReturnType<typeof t> }) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-mono font-semibold ${METHOD_COLORS[ep.method]}`}>
            {ep.method}
          </span>
          <code className="font-mono text-xl text-[var(--text-primary)]">{ep.path}</code>
        </div>
        <p className="text-[var(--text-secondary)] text-sm mt-3">{ep.description}</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:gap-6">
        <div>
          <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2">{tl.agency.requiredScope}</p>
          <code className="inline-block bg-[var(--surface-3)] border border-[var(--border-subtle)] text-info font-mono text-sm px-3 py-1 rounded-lg">
            {ep.scope}
          </code>
        </div>

        {ep.serviceOwner && (
          <div className="flex-1">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-2 flex items-center gap-1">
              <Layers size={10} /> Backend Service
            </p>
            <p className="text-xs text-[var(--text-secondary)] bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-1.5 leading-relaxed">
              {ep.serviceOwner}
            </p>
          </div>
        )}
      </div>

      {ep.params && ep.params.length > 0 && (
        <div>
          <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-3">{tl.agency.parameters}</p>
          <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                  {['Name', 'In', 'Required', 'Description'].map((h) => (
                    <th key={h} className="text-left px-4 py-2.5 text-[var(--text-muted)] font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ep.params.map((p, idx) => (
                  <tr key={p.name} className={idx % 2 === 0 ? 'bg-[var(--surface-1)]' : 'bg-[var(--surface-2)]'}>
                    <td className="px-4 py-2.5 font-mono text-[var(--text-primary)]">{p.name}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] px-2 py-0.5 rounded font-mono">{p.in}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      {p.required ? (
                        <span className="text-xs bg-[var(--brand)]/10 text-[var(--brand)] border border-[var(--brand)]/30 px-2 py-0.5 rounded">req</span>
                      ) : (
                        <span className="text-[var(--text-muted)] text-xs">opt</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-[var(--text-secondary)]">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {ep.requestBody && (
        <div>
          <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-3">{tl.agency.requestBody}</p>
          <JsonBlock code={ep.requestBody} />
        </div>
      )}

      <div>
        <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-3">{tl.agency.response}</p>
        <JsonBlock code={ep.responseBody} />
      </div>

      <div className="pt-2">
        <Link
          href="/agency/sandbox"
          className="inline-flex items-center gap-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
        >
          {tl.agency.tryInSandbox}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}

export default function ApiReferencePage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [selectedKey, setSelectedKey] = useState<string>('create-campaign')
  const selectedEp = apiEndpoints.find(ep => ep.key === selectedKey) ?? apiEndpoints[1]

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-8 py-6">
        <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)] mb-3">{tl.agency.apiRefTitle}</h1>
        <div className="flex flex-wrap gap-2">
          {['Rate limit 5,000 req/min', 'T+4h same-day', 'OAuth 2.0', 'webhooks', 'https://api.rakutenads.jp'].map(c => (
            <span key={c} className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-xs font-mono">
              {c}
            </span>
          ))}
        </div>
      </div>

      {/* Two-column layout */}
      <div className="flex h-[calc(100vh-130px)]">
        {/* Left: endpoint list */}
        <div className="w-1/3 border-r border-[var(--border-subtle)] bg-[var(--surface-1)] overflow-y-auto">
          <div className="p-4">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-widest mb-3 px-2">Endpoints</p>
            <div className="space-y-1">
              {apiEndpoints.map(ep => (
                <button
                  key={ep.key}
                  onClick={() => setSelectedKey(ep.key)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    selectedKey === ep.key
                      ? 'bg-[var(--surface-3)] border border-[var(--border-default)]'
                      : 'hover:bg-[var(--surface-hover)] border border-transparent'
                  }`}
                >
                  <span className={`shrink-0 inline-flex items-center justify-center w-14 py-0.5 rounded text-xs font-mono font-bold ${METHOD_COLORS[ep.method]}`}>
                    {ep.method}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-secondary)] truncate">{ep.path}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: detail panel */}
        <div className="flex-1 overflow-y-auto bg-[var(--surface-0)] p-8">
          {selectedEp && <EndpointDetail ep={selectedEp} tl={tl} />}
        </div>
      </div>
    </div>
  )
}
