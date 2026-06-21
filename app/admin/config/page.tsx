'use client'

import { useState } from 'react'
import { Plus, X, Pencil, Megaphone, Info } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { productGroupConfigs } from '@/lib/data'
import { cn, formatCurrency } from '@/lib/utils'
import type { ProductGroupConfig, ProductGroup } from '@/lib/types'

const groupMeta: Record<ProductGroup, { label: string; topColor: string; badgeClass: string }> = {
  event: { label: '① Event', topColor: 'bg-event', badgeClass: 'bg-event/10 text-event border-event/30' },
  awareness: { label: '② Awareness', topColor: 'bg-awareness', badgeClass: 'bg-awareness/10 text-awareness border-awareness/30' },
  direct: { label: '③ Direct', topColor: 'bg-[var(--brand)]', badgeClass: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30' },
}

function Chip({ label, color }: { label: string; color?: string }) {
  return (
    <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border inline-flex items-center', color ?? 'bg-[var(--surface-3)] text-[var(--text-secondary)] border-[var(--border-subtle)]')}>
      {label}
    </span>
  )
}

function AddChip({ onAdd, placeholder }: { onAdd: (value: string) => void; placeholder?: string }) {
  const [open, setOpen] = useState(false)
  const [val, setVal] = useState('')

  function commit() {
    if (val.trim()) { onAdd(val.trim()); setVal('') }
    setOpen(false)
  }

  if (open) {
    return (
      <span className="inline-flex items-center gap-1">
        <input
          autoFocus value={val} onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') { setOpen(false); setVal('') } }}
          className="bg-[var(--surface-3)] border border-[var(--brand)]/60 rounded-lg px-2 py-0.5 text-xs text-[var(--text-primary)] focus:outline-none w-28"
          placeholder={placeholder ?? '…'}
        />
        <button onClick={commit} className="text-positive hover:opacity-80 text-xs">✓</button>
        <button onClick={() => { setOpen(false); setVal('') }} className="text-[var(--text-muted)] hover:text-negative text-xs">✗</button>
      </span>
    )
  }

  return (
    <button
      onClick={() => setOpen(true)}
      className="text-xs font-medium px-2 py-0.5 rounded-lg border border-dashed border-[var(--border-default)] text-[var(--text-muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all inline-flex items-center gap-1"
    >
      <Plus size={10} />
    </button>
  )
}

function EditDialog({ config, onClose, onSave, tl }: {
  config: ProductGroupConfig; onClose: () => void; onSave: (updates: Partial<ProductGroupConfig>) => void; tl: ReturnType<typeof t>
}) {
  const [maxBudget, setMaxBudget] = useState(String(config.max_daily_budget))
  const [minBudget, setMinBudget] = useState(String(config.min_daily_budget))
  const [reviewSla, setReviewSla] = useState(String(config.review_sla_minutes))
  const inputCls = 'bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors w-full'
  const meta = groupMeta[config.key]

  function handleSave() {
    onSave({ max_daily_budget: Number(maxBudget) || config.max_daily_budget, min_daily_budget: Number(minBudget) || config.min_daily_budget, review_sla_minutes: Number(reviewSla) || config.review_sla_minutes })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[var(--surface-1)] rounded-2xl border border-[var(--border-default)] shadow-modal w-full max-w-md p-6 flex flex-col gap-5">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded hover:bg-[var(--surface-3)] text-[var(--text-muted)] transition-colors"><X size={16} /></button>
        <div className="flex items-center gap-2">
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', meta.badgeClass)}>{meta.label}</span>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">{tl.admin.edit}</h3>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">{tl.campaignDetail.dailyBudget} Max (¥)</label>
            <input type="number" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">{tl.campaignDetail.dailyBudget} Min (¥)</label>
            <input type="number" value={minBudget} onChange={(e) => setMinBudget(e.target.value)} className={inputCls} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">Review SLA (min)</label>
            <input type="number" value={reviewSla} onChange={(e) => setReviewSla(e.target.value)} className={inputCls} />
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-1">
          <button onClick={onClose} className="h-9 px-4 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] transition-all">{tl.common.cancel}</button>
          <button onClick={handleSave} className="h-9 px-5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all">{tl.common.save}</button>
        </div>
      </div>
    </div>
  )
}

function ConfigCard({ configKey, config, onUpdate, tl }: {
  configKey: ProductGroup; config: ProductGroupConfig; onUpdate: (key: ProductGroup, updates: Partial<ProductGroupConfig>) => void; tl: ReturnType<typeof t>
}) {
  const { showToast } = useAppStore()
  const [editOpen, setEditOpen] = useState(false)
  const [creativeFormats, setCreativeFormats] = useState(config.creative_formats)
  const meta = groupMeta[configKey]

  function handleAddFormat(val: string) {
    const updated = [...creativeFormats, val]
    setCreativeFormats(updated); onUpdate(configKey, { creative_formats: updated })
  }

  return (
    <>
      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-hidden flex flex-col">
        <div className={cn('h-1 w-full', meta.topColor)} />
        <div className="p-5 flex flex-col gap-4 flex-1">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', meta.badgeClass)}>{meta.label}</span>
              <span className="text-xs text-[var(--text-muted)] font-mono">v{config.version}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-[var(--text-muted)] font-medium">{tl.admin.creativeFormats}</p>
            <div className="flex flex-wrap gap-1.5">
              {creativeFormats.map((f) => <Chip key={f} label={f} />)}
              <AddChip onAdd={handleAddFormat} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-[var(--text-muted)] font-medium">{tl.admin.bidStrategies}</p>
            <div className="flex flex-wrap gap-1.5">
              {config.bid_strategies.map((s) => <Chip key={s} label={s} />)}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs text-[var(--text-muted)] font-medium">{tl.admin.extensions}</p>
            <div className="flex flex-wrap gap-1.5">
              {config.extensions.map((e) => <Chip key={e} label={e} color="bg-info/10 text-info border-info/30" />)}
            </div>
          </div>

          <div className="bg-[var(--surface-3)] rounded-xl px-3 py-2 flex flex-col gap-1 text-xs text-[var(--text-muted)] border border-[var(--border-subtle)]">
            <span>{tl.campaignDetail.dailyBudget}: {formatCurrency(config.min_daily_budget)} – {formatCurrency(config.max_daily_budget, true)}</span>
            <span>SLA: ~{config.review_sla_minutes}min</span>
          </div>

          <div className="flex items-center gap-2 mt-auto pt-1">
            <button
              onClick={() => setEditOpen(true)}
              className="h-8 px-3 rounded-lg text-xs font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)] transition-all flex items-center gap-1"
            >
              <Pencil size={11} /> {tl.admin.edit}
            </button>
            <button
              onClick={() => showToast(`${meta.label} — ${tl.admin.publish}`, 'success')}
              className="h-8 px-3 rounded-lg text-xs font-medium bg-[var(--brand)]/10 text-[var(--brand)] border border-[var(--brand)]/30 hover:bg-[var(--brand)]/20 transition-all flex items-center gap-1"
            >
              <Megaphone size={11} /> {tl.admin.publish}
            </button>
          </div>
        </div>
      </div>

      {editOpen && (
        <EditDialog
          config={{ ...config, creative_formats: creativeFormats }}
          onClose={() => setEditOpen(false)}
          onSave={(updates) => onUpdate(configKey, updates)}
          tl={tl}
        />
      )}
    </>
  )
}

export default function AdminConfigPage() {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const [configs, setConfigs] = useState(productGroupConfigs)

  function handleUpdate(key: ProductGroup, updates: Partial<ProductGroupConfig>) {
    setConfigs((prev) => ({ ...prev, [key]: { ...prev[key], ...updates } }))
    showToast(`${groupMeta[key].label} — ${tl.common.save}`, 'success')
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.admin.configTitle}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.admin.configSub}</p>
        </div>
        <button
          onClick={() => showToast(tl.admin.publishConfig, 'success')}
          className="h-9 px-5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all flex items-center gap-2"
        >
          <Megaphone size={14} />
          {tl.admin.publishConfig}
        </button>
      </div>

      <div className="bg-info/10 rounded-xl border border-info/30 px-4 py-3 flex items-start gap-3">
        <Info size={16} className="text-info mt-0.5 shrink-0" />
        <p className="text-sm text-info">{tl.admin.configSub}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {(['event', 'awareness', 'direct'] as ProductGroup[]).map((key) => (
          <ConfigCard key={key} configKey={key} config={configs[key]} onUpdate={handleUpdate} tl={tl} />
        ))}
      </div>
    </div>
  )
}
