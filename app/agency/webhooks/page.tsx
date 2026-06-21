'use client'

import { useState } from 'react'
import { Plus, Send, Trash2, X, CheckCircle, XCircle, Copy, Check } from 'lucide-react'
import { webhookEvents } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import type { WebhookEvent } from '@/lib/types'

interface RegisteredEndpoint {
  id: string
  url: string
  events: string[]
  active: boolean
  createdAt: string
  signingSecret: string
}

const ALL_EVENTS = [
  'campaign.status_changed', 'campaign.ended', 'budget.almost_depleted',
  'budget.updated', 'bid_changed', 'batch.completed', 'audience.sync_complete',
]

const INITIAL_ENDPOINTS: RegisteredEndpoint[] = [
  {
    id: 'wh_5521',
    url: 'https://agency-bi.example.com/hooks/rakuten',
    events: ['campaign.status_changed', 'budget.almost_depleted', 'bid_changed'],
    active: true,
    createdAt: '2026-06-01',
    signingSecret: 'whsec_a1b2c3d4e5f6g7h8i9j0',
  },
  {
    id: 'wh_5488',
    url: 'https://staging.agency-bi.example.com/hooks/test',
    events: ['campaign.status_changed', 'batch.completed'],
    active: false,
    createdAt: '2026-05-15',
    signingSecret: 'whsec_x9y8z7w6v5u4t3s2r1q0',
  },
]

export default function WebhooksPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [endpoints, setEndpoints] = useState<RegisteredEndpoint[]>(INITIAL_ENDPOINTS)
  const [showAdd, setShowAdd] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [payloadDialog, setPayloadDialog] = useState<WebhookEvent | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [newUrl, setNewUrl] = useState('')
  const [newEvents, setNewEvents] = useState<Set<string>>(new Set(['campaign.status_changed']))
  const [justCreated, setJustCreated] = useState<RegisteredEndpoint | null>(null)

  function handleCopy(id: string, value: string) {
    navigator.clipboard.writeText(value).catch(() => {})
    setCopiedId(id); setTimeout(() => setCopiedId(null), 1500)
  }

  function toggleEvent(evt: string) {
    setNewEvents(prev => { const next = new Set(prev); next.has(evt) ? next.delete(evt) : next.add(evt); return next })
  }

  function handleAdd() {
    if (!newUrl.trim()) return
    const id = `wh_${Date.now().toString().slice(-4)}`
    const secret = `whsec_${Math.random().toString(36).slice(2, 22)}`
    const created: RegisteredEndpoint = { id, url: newUrl.trim(), events: Array.from(newEvents), active: true, createdAt: new Date().toISOString().slice(0, 10), signingSecret: secret }
    setEndpoints(prev => [...prev, created])
    setJustCreated(created); setNewUrl(''); setNewEvents(new Set(['campaign.status_changed'])); setShowAdd(false)
  }

  function handleDelete(id: string) {
    setEndpoints(prev => prev.filter(e => e.id !== id)); setDeleteTarget(null)
  }

  function handleTestSend(id: string) {
    const el = document.getElementById(`test-btn-${id}`)
    if (el) {
      el.textContent = tl.common.success
      el.classList.add('text-positive')
      setTimeout(() => { el.textContent = tl.agency.testSend; el.classList.remove('text-positive') }, 2000)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.agency.webhooksTitle}</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1">{tl.agency.webhooksSub}</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            {tl.agency.addEndpoint}
          </button>
        </div>
      </div>

      <div className="p-8 max-w-4xl space-y-8">
        {/* Signing secret notice */}
        {justCreated && (
          <div className="bg-positive/10 border border-positive/30 rounded-xl p-5 animate-slide-up">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-positive text-sm font-semibold mb-1">{tl.common.success}</p>
                <div className="flex items-center gap-2 mt-3">
                  <code className="font-mono text-sm bg-[var(--surface-0)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-lg text-[var(--text-primary)]">
                    {justCreated.signingSecret}
                  </code>
                  <button onClick={() => handleCopy('secret', justCreated.signingSecret)} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded">
                    {copiedId === 'secret' ? <Check className="w-4 h-4 text-positive" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button onClick={() => setJustCreated(null)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded"><X className="w-4 h-4" /></button>
            </div>
          </div>
        )}

        {/* Registered Endpoints */}
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">{tl.agency.webhooksTitle}</h2>
          <div className="space-y-4">
            {endpoints.map(ep => (
              <div key={ep.id} className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl p-5 shadow-card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <code className="font-mono text-sm text-[var(--text-primary)]">{ep.url}</code>
                      {ep.active ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-positive/10 text-positive border border-positive/30 font-medium">Active</span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--text-muted)] border border-[var(--border-subtle)] font-medium">Inactive</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {ep.events.map(evt => (
                        <span key={evt} className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-mono bg-warning/10 text-warning border border-warning/30">{evt}</span>
                      ))}
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">{tl.admin.created}: {ep.createdAt} · ID: {ep.id}</p>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      id={`test-btn-${ep.id}`}
                      onClick={() => handleTestSend(ep.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {tl.agency.testSend}
                    </button>
                    <button
                      onClick={() => setDeleteTarget(ep.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-negative/10 hover:bg-negative/20 border border-negative/30 text-negative text-xs transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {tl.agency.deleteEndpoint}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Deliveries */}
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)] mb-4">{tl.agency.recentDeliveries}</h2>
          <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                  {['Event', tl.roles.merchant, 'Status', tl.admin.created, 'Payload'].map(h => (
                    <th key={h} className={`text-left px-4 py-3 text-[var(--text-muted)] font-medium text-xs uppercase tracking-wide${h === 'Payload' ? ' text-right' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {webhookEvents.map((ev, idx) => (
                  <tr key={ev.id} className={`border-b border-[var(--border-subtle)] last:border-b-0 ${idx % 2 === 0 ? 'bg-[var(--surface-1)]' : 'bg-[var(--surface-2)]'}`}>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-mono bg-warning/10 text-warning border border-warning/30">{ev.type}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--text-secondary)] text-xs">{ev.merchantId ?? '—'}</td>
                    <td className="px-4 py-3">
                      {ev.status === 'delivered' ? (
                        <span className="inline-flex items-center gap-1 text-positive text-xs"><CheckCircle className="w-3.5 h-3.5" />200 OK</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-negative text-xs"><XCircle className="w-3.5 h-3.5" />failed</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-[var(--text-muted)] text-xs">{ev.deliveredAt}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => setPayloadDialog(ev)} className="text-xs text-info hover:text-info/80 transition-colors">Payload</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Endpoint Dialog */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">{tl.agency.addEndpoint}</h2>
              <button onClick={() => setShowAdd(false)} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1.5">URL</label>
                <input type="url" value={newUrl} onChange={e => setNewUrl(e.target.value)} placeholder="https://your-server.com/hooks/rakuten"
                  className="w-full bg-[var(--surface-0)] border border-[var(--border-default)] text-[var(--text-primary)] font-mono text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-[var(--brand)] placeholder:text-[var(--text-muted)]" />
              </div>
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-2">Events</label>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {ALL_EVENTS.map(evt => (
                    <label key={evt} className="flex items-center gap-2.5 cursor-pointer group">
                      <input type="checkbox" checked={newEvents.has(evt)} onChange={() => toggleEvent(evt)} className="accent-[var(--brand)] w-4 h-4 rounded" />
                      <code className="text-sm font-mono text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">{evt}</code>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAdd(false)} className="flex-1 px-4 py-2 rounded-xl bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm transition-colors">{tl.common.cancel}</button>
              <button onClick={handleAdd} disabled={!newUrl.trim() || newEvents.size === 0} className="flex-1 px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium transition-colors disabled:opacity-40">{tl.common.save}</button>
            </div>
          </div>
        </div>
      )}

      {/* Payload Dialog */}
      {payloadDialog && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal w-full max-w-lg p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">Payload</h2>
                <code className="text-xs text-[var(--text-muted)] font-mono">{payloadDialog.type}</code>
              </div>
              <button onClick={() => setPayloadDialog(null)} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded"><X className="w-5 h-5" /></button>
            </div>
            <pre className="font-mono text-xs bg-[var(--surface-0)] border border-[var(--border-subtle)] rounded-xl p-4 overflow-x-auto leading-5 text-[var(--text-secondary)]">
              {JSON.stringify(payloadDialog.payload, null, 2)}
            </pre>
            <p className="text-xs text-[var(--text-muted)] mt-3 font-mono">{payloadDialog.deliveredAt}</p>
          </div>
        </div>
      )}

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal w-full max-w-sm p-6 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-negative/10 border border-negative/30 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-negative" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{tl.agency.deleteEndpoint}</h2>
                <p className="text-xs text-negative">{tl.common.delete}</p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 px-4 py-2 rounded-xl bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm transition-colors">{tl.common.cancel}</button>
              <button onClick={() => handleDelete(deleteTarget)} className="flex-1 px-4 py-2 rounded-xl bg-negative hover:bg-negative/90 text-white text-sm font-medium transition-colors">{tl.common.delete}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
