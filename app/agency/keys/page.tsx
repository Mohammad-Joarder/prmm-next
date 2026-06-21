'use client'

import { useState } from 'react'
import { Copy, RefreshCw, Trash2, Plus, Eye, EyeOff, X, Check } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'

interface ApiKey {
  id: string
  name: string
  env: 'live' | 'sandbox'
  maskedKey: string
  fullKey: string
  scopes: string[]
  createdAt: string
}

const INITIAL_KEYS: ApiKey[] = [
  {
    id: 'key_001',
    name: 'Production Integration',
    env: 'live',
    maskedKey: 'prmm_live_••••••••••••••••••••••••4a8f',
    fullKey: 'prmm_live_4xKmNp7qRv2Yw9Zt1Bsd3Ue6Hf4a8f',
    scopes: ['campaigns:read', 'campaigns:write', 'reports:read', 'audiences:read'],
    createdAt: '2026-05-10',
  },
  {
    id: 'key_002',
    name: 'Sandbox Testing',
    env: 'sandbox',
    maskedKey: 'prmm_test_••••••••••••••••••••••••c2d1',
    fullKey: 'prmm_test_9aLkMx4nQr7Vw2Yt8Cp5Uf3Hg0c2d1',
    scopes: ['campaigns:read', 'campaigns:write', 'reports:read', 'audiences:read', 'account:read', 'events:subscribe'],
    createdAt: '2026-06-01',
  },
]

const ALL_SCOPES = [
  'campaigns:read', 'campaigns:write', 'reports:read',
  'audiences:read', 'account:read', 'events:subscribe',
]

export default function KeysPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [keys, setKeys] = useState<ApiKey[]>(INITIAL_KEYS)
  const [showGenerate, setShowGenerate] = useState(false)
  const [rotateTarget, setRotateTarget] = useState<string | null>(null)
  const [revokeTarget, setRevokeTarget] = useState<string | null>(null)
  const [revealedKeys, setRevealedKeys] = useState<Set<string>>(new Set())
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [newName, setNewName] = useState('')
  const [newEnv, setNewEnv] = useState<'live' | 'sandbox'>('sandbox')
  const [newScopes, setNewScopes] = useState<Set<string>>(new Set(['campaigns:read']))

  function handleCopy(keyId: string, value: string) {
    navigator.clipboard.writeText(value).catch(() => {})
    setCopiedId(keyId)
    setTimeout(() => setCopiedId(null), 1500)
  }

  function toggleReveal(keyId: string) {
    setRevealedKeys(prev => {
      const next = new Set(prev)
      next.has(keyId) ? next.delete(keyId) : next.add(keyId)
      return next
    })
  }

  function handleGenerate() {
    if (!newName.trim()) return
    const id = `key_${Date.now()}`
    const prefix = newEnv === 'live' ? 'prmm_live' : 'prmm_test'
    const rand = Math.random().toString(36).slice(2, 10)
    setKeys(prev => [...prev, {
      id, name: newName.trim(), env: newEnv,
      maskedKey: `${prefix}_••••••••••••••••••••••••••${rand.slice(0, 4)}`,
      fullKey: `${prefix}_${rand}${Math.random().toString(36).slice(2, 26)}`,
      scopes: Array.from(newScopes),
      createdAt: new Date().toISOString().slice(0, 10),
    }])
    setNewName(''); setNewEnv('sandbox'); setNewScopes(new Set(['campaigns:read'])); setShowGenerate(false)
  }

  function handleRotate(keyId: string) {
    setKeys(prev => prev.map(k => {
      if (k.id !== keyId) return k
      const prefix = k.env === 'live' ? 'prmm_live' : 'prmm_test'
      const rand = Math.random().toString(36).slice(2, 10)
      return { ...k, maskedKey: `${prefix}_••••••••••••••••••••••••••${rand.slice(0, 4)}`, fullKey: `${prefix}_${rand}${Math.random().toString(36).slice(2, 26)}` }
    }))
    setRotateTarget(null)
  }

  function handleRevoke(keyId: string) {
    setKeys(prev => prev.filter(k => k.id !== keyId))
    setRevokeTarget(null)
  }

  function toggleScope(scope: string) {
    setNewScopes(prev => {
      const next = new Set(prev)
      next.has(scope) ? next.delete(scope) : next.add(scope)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.agency.keysTitle}</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1">{tl.agency.keysSub}</p>
          </div>
          <button
            onClick={() => setShowGenerate(true)}
            className="inline-flex items-center gap-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            {tl.agency.generateKey}
          </button>
        </div>
      </div>

      {/* Keys list */}
      <div className="p-8 max-w-4xl space-y-4">
        {keys.map(k => (
          <div key={k.id} className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-base font-semibold text-[var(--text-primary)]">{k.name}</span>
                  {k.env === 'live' ? (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-positive/10 text-positive border border-positive/30 font-medium uppercase tracking-wide">
                      {tl.agency.liveEnv}
                    </span>
                  ) : (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/30 font-medium uppercase tracking-wide">
                      {tl.agency.sandboxEnv}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <code className="font-mono text-sm text-[var(--text-secondary)] bg-[var(--surface-0)] border border-[var(--border-subtle)] px-3 py-1.5 rounded-lg">
                    {revealedKeys.has(k.id) ? k.fullKey : k.maskedKey}
                  </code>
                  <button
                    onClick={() => toggleReveal(k.id)}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded"
                  >
                    {revealedKeys.has(k.id) ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => handleCopy(k.id, revealedKeys.has(k.id) ? k.fullKey : k.maskedKey)}
                    className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded"
                  >
                    {copiedId === k.id ? <Check className="w-4 h-4 text-positive" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {k.scopes.map(s => (
                    <span key={s} className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-mono bg-info/10 text-info border border-info/30">{s}</span>
                  ))}
                </div>

                <p className="text-xs text-[var(--text-muted)]">{tl.admin.created}: {k.createdAt}</p>
              </div>

              <div className="flex flex-col gap-2 shrink-0">
                <button
                  onClick={() => setRotateTarget(k.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface-3)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-xs transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {tl.agency.rotateKey}
                </button>
                <button
                  onClick={() => setRevokeTarget(k.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-negative/10 hover:bg-negative/20 border border-negative/30 text-negative text-xs transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {tl.agency.revokeKey}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Generate Key Dialog */}
      {showGenerate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-[var(--text-primary)]">{tl.agency.generateKey}</h2>
              <button onClick={() => setShowGenerate(false)} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1.5">Name</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Dashboard Integration"
                  className="w-full bg-[var(--surface-0)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-[var(--brand)] placeholder:text-[var(--text-muted)]"
                />
              </div>
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-1.5">Environment</label>
                <select
                  value={newEnv}
                  onChange={e => setNewEnv(e.target.value as 'live' | 'sandbox')}
                  className="w-full bg-[var(--surface-0)] border border-[var(--border-default)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg focus:outline-none focus:border-[var(--brand)]"
                >
                  <option value="sandbox">{tl.agency.sandboxEnv}</option>
                  <option value="live">{tl.agency.liveEnv}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-[var(--text-secondary)] mb-2">Scopes</label>
                <div className="space-y-2">
                  {ALL_SCOPES.map(s => (
                    <label key={s} className="flex items-center gap-2.5 cursor-pointer group">
                      <input type="checkbox" checked={newScopes.has(s)} onChange={() => toggleScope(s)} className="accent-[var(--brand)] w-4 h-4 rounded" />
                      <code className="text-sm font-mono text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">{s}</code>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowGenerate(false)}
                className="flex-1 px-4 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm transition-colors"
              >
                {tl.common.cancel}
              </button>
              <button
                onClick={handleGenerate}
                disabled={!newName.trim()}
                className="flex-1 px-4 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium transition-colors disabled:opacity-40"
              >
                {tl.common.confirm}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rotate Confirm Dialog */}
      {rotateTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal w-full max-w-sm p-6 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-warning/10 border border-warning/30 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-warning" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{tl.agency.rotateKey}</h2>
                <p className="text-xs text-[var(--text-muted)]">{tl.common.confirm}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-secondary)] mb-6">Current key will be invalidated immediately.</p>
            <div className="flex gap-3">
              <button onClick={() => setRotateTarget(null)} className="flex-1 px-4 py-2 rounded-xl bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm transition-colors">{tl.common.cancel}</button>
              <button onClick={() => handleRotate(rotateTarget)} className="flex-1 px-4 py-2 rounded-xl bg-warning text-[var(--surface-0)] hover:bg-warning/90 text-sm font-medium transition-colors">{tl.agency.rotateKey}</button>
            </div>
          </div>
        </div>
      )}

      {/* Revoke Confirm Dialog */}
      {revokeTarget && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal w-full max-w-sm p-6 animate-slide-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-negative/10 border border-negative/30 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-negative" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text-primary)]">{tl.agency.revokeKey}</h2>
                <p className="text-xs text-negative">{tl.admin.delete}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--text-secondary)] mb-6">Key will be permanently invalidated.</p>
            <div className="flex gap-3">
              <button onClick={() => setRevokeTarget(null)} className="flex-1 px-4 py-2 rounded-xl bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-sm transition-colors">{tl.common.cancel}</button>
              <button onClick={() => handleRevoke(revokeTarget)} className="flex-1 px-4 py-2 rounded-xl bg-negative hover:bg-negative/90 text-white text-sm font-medium transition-colors">{tl.agency.revokeKey}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
