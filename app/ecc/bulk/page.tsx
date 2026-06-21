'use client'

import { useState } from 'react'
import { DollarSign, TrendingUp, PauseCircle, X, Check } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type ActionType = 'budget' | 'bid' | 'pause'

export default function EccBulkPage() {
  const { showToast, language } = useAppStore()
  const tl = t(language)

  const actions = [
    {
      type: 'budget' as ActionType,
      icon: <DollarSign size={22} />,
      title: tl.ecc.budgetAdjust,
      description: tl.ecc.bulkTitle,
      color: 'text-positive',
      borderColor: 'border-positive/40',
    },
    {
      type: 'bid' as ActionType,
      icon: <TrendingUp size={22} />,
      title: tl.ecc.bidChange,
      description: tl.ecc.changeValue,
      color: 'text-info',
      borderColor: 'border-info/40',
    },
    {
      type: 'pause' as ActionType,
      icon: <PauseCircle size={22} />,
      title: tl.ecc.pauseResume,
      description: tl.ecc.pauseResume,
      color: 'text-warning',
      borderColor: 'border-warning/40',
    },
  ]

  const productGroups = [
    { value: 'all', label: tl.common.all },
    { value: 'event', label: `① ${tl.groups.event}` },
    { value: 'awareness', label: `② ${tl.groups.awareness}` },
    { value: 'direct', label: `③ ${tl.groups.direct}` },
  ]

  const [selectedType, setSelectedType] = useState<ActionType | null>(null)
  const [productGroup, setProductGroup] = useState('all')
  const [changeValue, setChangeValue] = useState('')
  const [bidStrategy, setBidStrategy] = useState('target_roas')
  const [pauseAction, setPauseAction] = useState<'pause' | 'resume'>('pause')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [applying, setApplying] = useState(false)

  const selectedAction = actions.find((a) => a.type === selectedType)
  const groupLabel = productGroups.find((g) => g.value === productGroup)?.label ?? ''

  const inputCls = 'bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors w-full'

  function buildSummary(): string {
    if (!selectedType) return ''
    if (selectedType === 'budget') return `${groupLabel} — ¥${Number(changeValue).toLocaleString('ja-JP')}`
    if (selectedType === 'bid') return `${groupLabel} — ${bidStrategy} (${changeValue})`
    return `${groupLabel} — ${pauseAction === 'pause' ? tl.status.paused : tl.ecc.pauseResume}`
  }

  function handleApply() {
    setApplying(true)
    setTimeout(() => {
      setApplying(false)
      setConfirmOpen(false)
      showToast(tl.ecc.bulkTitle, 'success')
      setSelectedType(null)
      setChangeValue('')
    }, 900)
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.ecc.bulkTitle}</h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.ecc.portfolioSub}</p>
      </div>

      {/* Action type cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {actions.map((action) => (
          <button
            key={action.type}
            onClick={() => setSelectedType(selectedType === action.type ? null : action.type)}
            className={cn(
              'bg-[var(--surface-2)] rounded-xl border p-5 flex flex-col gap-3 text-left transition-all hover:border-[var(--brand)]/40',
              selectedType === action.type
                ? `border-[var(--brand)] ${action.borderColor} ring-1 ring-[var(--brand)]/30`
                : 'border-[var(--border-subtle)]'
            )}
          >
            <div className={cn('flex items-center gap-2', action.color)}>
              {action.icon}
              <span className="text-base font-semibold">{action.title}</span>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">{action.description}</p>
            {selectedType === action.type && (
              <span className="text-xs font-medium text-[var(--brand)]">{tl.common.confirm} ✓</span>
            )}
          </button>
        ))}
      </div>

      {/* Params form */}
      {selectedType && (
        <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--brand)]/30 p-5 flex flex-col gap-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {selectedAction?.title}
          </h2>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs text-[var(--text-muted)]">{tl.ecc.targetGroup}</label>
            <select value={productGroup} onChange={(e) => setProductGroup(e.target.value)} className={inputCls}>
              {productGroups.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </select>
          </div>

          {selectedType === 'budget' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-[var(--text-muted)]">{tl.ecc.changeValue} (¥)</label>
              <input
                type="number"
                value={changeValue}
                onChange={(e) => setChangeValue(e.target.value)}
                placeholder="20000"
                className={inputCls}
              />
            </div>
          )}

          {selectedType === 'bid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-muted)]">{tl.ecc.bidChange}</label>
                <select value={bidStrategy} onChange={(e) => setBidStrategy(e.target.value)} className={inputCls}>
                  <option value="target_roas">Target ROAS</option>
                  <option value="target_cpa">Target CPA</option>
                  <option value="max_conversions">Max Conversions</option>
                  <option value="enhanced_cpc">Enhanced CPC</option>
                  <option value="fixed_cpc">Fixed CPC</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-muted)]">{tl.ecc.changeValue}</label>
                <input
                  type="number"
                  value={changeValue}
                  onChange={(e) => setChangeValue(e.target.value)}
                  placeholder="3.5"
                  className={inputCls}
                />
              </div>
            </div>
          )}

          {selectedType === 'pause' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-[var(--text-muted)]">{tl.ecc.pauseResume}</label>
              <div className="flex items-center gap-2">
                {(['pause', 'resume'] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setPauseAction(opt)}
                    className={cn(
                      'h-9 px-4 rounded-lg text-sm font-medium border transition-all',
                      pauseAction === opt
                        ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                        : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]'
                    )}
                  >
                    {opt === 'pause' ? tl.status.paused : tl.campaignDetail.resume}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-1">
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={selectedType !== 'pause' && !changeValue}
              className="h-9 px-5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all disabled:opacity-40"
            >
              {tl.ecc.previewApply}
            </button>
          </div>
        </div>
      )}

      {!selectedType && (
        <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-10 flex flex-col items-center justify-center text-center gap-2">
          <p className="text-sm text-[var(--text-muted)]">{tl.ecc.bulkTitle}</p>
          <p className="text-xs text-[var(--text-muted)]">{tl.ecc.targetGroup}</p>
        </div>
      )}

      {/* Confirm dialog */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !applying && setConfirmOpen(false)}
          />
          <div className="relative bg-[var(--surface-1)] rounded-2xl border border-[var(--border-default)] shadow-modal w-full max-w-md p-6 flex flex-col gap-5">
            <button
              onClick={() => !applying && setConfirmOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded hover:bg-[var(--surface-3)] text-[var(--text-muted)] transition-colors"
              disabled={applying}
            >
              <X size={16} />
            </button>

            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">{tl.ecc.bulkTitle}</h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{tl.ecc.portfolioSub}</p>
            </div>

            <div className="bg-[var(--surface-3)] rounded-xl p-4 border border-[var(--border-subtle)]">
              <p className="text-sm font-medium text-[var(--text-primary)] mb-2">{tl.ecc.previewApply}</p>
              <p className="text-sm text-[var(--text-secondary)]">{buildSummary()}</p>
            </div>

            <div className="bg-warning/10 rounded-xl px-4 py-3 border border-warning/30">
              <p className="text-xs text-warning">{tl.admin.revenueProtection}</p>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                disabled={applying}
                className="h-9 px-4 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] transition-all disabled:opacity-50"
              >
                {tl.common.cancel}
              </button>
              <button
                onClick={handleApply}
                disabled={applying}
                className="h-9 px-5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all disabled:opacity-60 flex items-center gap-2"
              >
                {applying ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {tl.common.saving}
                  </>
                ) : (
                  <>
                    <Check size={15} />
                    {tl.common.confirm}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
