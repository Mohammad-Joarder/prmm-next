'use client'

import { useState } from 'react'
import { Plus, Trash2, X, Check } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { ngRules as initialNgRules } from '@/lib/data'
import { cn } from '@/lib/utils'
import type { NgRule } from '@/lib/types'

const actionBadge: Record<NgRule['action'], string> = {
  block: 'bg-negative/10 text-negative border-negative/30',
  review: 'bg-warning/10 text-warning border-warning/30',
}

const actionOptions: NgRule['action'][] = ['block', 'review']

function AddRuleDialog({ onClose, onAdd, tl }: { onClose: () => void; onAdd: (rule: NgRule) => void; tl: ReturnType<typeof t> }) {
  const [pattern, setPattern] = useState('')
  const [action, setAction] = useState<NgRule['action']>('block')
  const [scope, setScope] = useState<NgRule['scope']>('all')
  const inputCls = 'bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors w-full'

  const scopeOptions = [
    { value: 'all', label: tl.common.all },
    { value: 'event', label: tl.groups.event },
    { value: 'awareness', label: tl.groups.awareness },
    { value: 'direct', label: tl.groups.direct },
  ]
  const actionLabel: Record<NgRule['action'], string> = { block: tl.admin.block, review: tl.admin.review }

  function handleAdd() {
    if (!pattern.trim()) return
    onAdd({ id: `ng_${String(Date.now()).slice(-4)}`, name: pattern.trim(), pattern: pattern.trim(), action, scope, createdAt: new Date().toISOString().slice(0, 10), createdBy: 'admin' })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[var(--surface-1)] rounded-2xl border border-[var(--border-default)] shadow-modal w-full max-w-md p-6 flex flex-col gap-5">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded hover:bg-[var(--surface-3)] text-[var(--text-muted)] transition-colors"><X size={16} /></button>
        <h3 className="text-base font-semibold text-[var(--text-primary)]">{tl.admin.addRule}</h3>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">{tl.admin.pattern}</label>
            <input autoFocus value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="例: 無料|フリー|0円" className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">{tl.admin.action}</label>
            <select value={action} onChange={(e) => setAction(e.target.value as NgRule['action'])} className={inputCls}>
              {actionOptions.map((a) => <option key={a} value={a}>{actionLabel[a]}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">{tl.admin.scope}</label>
            <select value={scope} onChange={(e) => setScope(e.target.value as NgRule['scope'])} className={inputCls}>
              {scopeOptions.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-1">
          <button onClick={onClose} className="h-9 px-4 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] transition-all">{tl.common.cancel}</button>
          <button onClick={handleAdd} disabled={!pattern.trim()} className="h-9 px-5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all disabled:opacity-40 flex items-center gap-2">
            <Check size={14} /> {tl.admin.addRule}
          </button>
        </div>
      </div>
    </div>
  )
}

function DeleteDialog({ rule, onClose, onConfirm, tl }: { rule: NgRule; onClose: () => void; onConfirm: () => void; tl: ReturnType<typeof t> }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[var(--surface-1)] rounded-2xl border border-[var(--border-default)] shadow-modal w-full max-w-sm p-6 flex flex-col gap-4">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">{tl.admin.delete}</h3>
        <p className="text-sm text-[var(--text-secondary)]">
          <code className="bg-[var(--surface-3)] px-1.5 rounded text-xs border border-[var(--border-subtle)]">{rule.pattern}</code>
        </p>
        <div className="flex items-center justify-end gap-3">
          <button onClick={onClose} className="h-9 px-4 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] transition-all">{tl.common.cancel}</button>
          <button onClick={onConfirm} className="h-9 px-4 rounded-lg text-sm font-medium bg-negative/10 text-negative border border-negative/30 hover:bg-negative/20 transition-all">{tl.common.delete}</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminNgRulesPage() {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const [rules, setRules] = useState<NgRule[]>(initialNgRules)
  const [addOpen, setAddOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<NgRule | null>(null)

  const scopeOptions = [
    { value: 'all', label: tl.common.all },
    { value: 'event', label: tl.groups.event },
    { value: 'awareness', label: tl.groups.awareness },
    { value: 'direct', label: tl.groups.direct },
  ]
  const actionLabel: Record<NgRule['action'], string> = { block: tl.admin.block, review: tl.admin.review }

  function handleAdd(rule: NgRule) { setRules((prev) => [...prev, rule]); showToast(tl.admin.addRule, 'success') }
  function handleDelete(id: string) { setRules((prev) => prev.filter((r) => r.id !== id)); setDeleteTarget(null); showToast(tl.admin.delete, 'info') }
  const scopeLabel = (scope: NgRule['scope']) => scopeOptions.find((s) => s.value === scope)?.label ?? scope

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.admin.ngTitle}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.admin.ngSub}</p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="h-9 px-4 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all flex items-center gap-2"
        >
          <Plus size={14} /> {tl.admin.addRule}
        </button>
      </div>

      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-3)]/50">
              <tr>
                {[tl.admin.ruleId, tl.admin.pattern, tl.admin.action, tl.admin.scope, tl.admin.created, ''].map((h) => (
                  <th key={h} className="text-left text-xs text-[var(--text-muted)] font-medium px-4 py-2.5 whitespace-nowrap last:text-right uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="px-4 py-3"><span className="font-mono text-xs text-[var(--text-muted)]">{rule.id}</span></td>
                  <td className="px-4 py-3">
                    <code className="bg-[var(--surface-3)] text-[var(--text-primary)] text-xs px-2 py-0.5 rounded-lg font-mono border border-[var(--border-subtle)]">{rule.pattern}</code>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', actionBadge[rule.action])}>{actionLabel[rule.action]}</span>
                  </td>
                  <td className="px-4 py-3"><span className="text-xs text-[var(--text-secondary)]">{scopeLabel(rule.scope)}</span></td>
                  <td className="px-4 py-3"><span className="text-xs text-[var(--text-muted)]">{rule.createdAt}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setDeleteTarget(rule)} className="p-1.5 rounded hover:bg-negative/10 text-[var(--text-muted)] hover:text-negative transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {rules.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">{tl.common.noData}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen && <AddRuleDialog onClose={() => setAddOpen(false)} onAdd={handleAdd} tl={tl} />}
      {deleteTarget && <DeleteDialog rule={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={() => handleDelete(deleteTarget.id)} tl={tl} />}
    </div>
  )
}
