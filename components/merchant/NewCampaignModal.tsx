'use client'

import { useState, useCallback, useId } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Switch from '@radix-ui/react-switch'
import {
  X, Zap, Megaphone, ShoppingCart, CheckCircle2,
  ChevronLeft, ChevronRight, Sparkles, Upload,
  Users, Tag, AlertTriangle,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { audienceData } from '@/lib/data'
import type { Campaign, ProductGroup } from '@/lib/types'
import { cn, groupLabel } from '@/lib/utils'

// ── NG check (simple local rule) ─────────────────────────────────────────────
const NG_PATTERNS = ['無料', '絶対', '確実に', '必ず', '治る', 'No.1', '第1位']

function checkNG(keyword: string): 'ok' | 'blocked' | 'review' {
  if (NG_PATTERNS.some((p) => keyword.includes(p))) {
    return ['絶対', '確実に', '必ず', '治る'].some((p) => keyword.includes(p)) ? 'blocked' : 'review'
  }
  return 'ok'
}

// ── Keyword chip ──────────────────────────────────────────────────────────────
function KeywordChip({ text, ngStatus, onRemove }: { text: string; ngStatus: 'ok' | 'review' | 'blocked'; onRemove: () => void }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg border',
      ngStatus === 'ok' && 'bg-[var(--surface-3)] border-[var(--border-subtle)] text-[var(--text-primary)]',
      ngStatus === 'review' && 'bg-warning/10 border-warning/30 text-warning',
      ngStatus === 'blocked' && 'bg-negative/10 border-negative/30 text-negative',
    )}>
      {ngStatus === 'review' && <AlertTriangle size={10} />}
      {ngStatus === 'blocked' && <X size={10} />}
      {text}
      <button onClick={onRemove} className="ml-0.5 hover:opacity-70"><X size={10} /></button>
    </span>
  )
}

// ── Form state type ───────────────────────────────────────────────────────────
interface FormKeyword {
  text: string
  matchType: 'broad' | 'phrase' | 'exact'
  bid: string
  ngStatus: 'ok' | 'review' | 'blocked'
}

interface FormState {
  goal: ProductGroup | null
  aiPrompt: string
  name: string
  dailyBudget: string
  startDate: string
  endDate: string
  aiPlanNote: string
  mode: 'auto' | 'custom'
  extGoogle: boolean
  extMeta: boolean
  bannerFile: string | null
  selectedAudiences: string[]
  keywords: FormKeyword[]
  keywordInput: string
  keywordMatchType: 'broad' | 'phrase' | 'exact'
  keywordBid: string
}

const INITIAL_FORM: FormState = {
  goal: null,
  aiPrompt: '',
  name: '',
  dailyBudget: '15000',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  aiPlanNote: '',
  mode: 'auto',
  extGoogle: false,
  extMeta: false,
  bannerFile: null,
  selectedAudiences: [],
  keywords: [],
  keywordInput: '',
  keywordMatchType: 'broad',
  keywordBid: '',
}

// ── Main component ────────────────────────────────────────────────────────────
interface NewCampaignModalProps {
  open: boolean
  onClose: () => void
}

export default function NewCampaignModal({ open, onClose }: NewCampaignModalProps) {
  const { currentMerchant, addCampaign, showToast, language } = useAppStore()
  const tl = t(language)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})
  const uid = useId()

  const STEPS = [
    { id: 1, label: tl.modal.step1Goal },
    { id: 2, label: tl.modal.step2Plan },
    { id: 3, label: tl.modal.step3Mode },
    { id: 4, label: tl.modal.step4Creative },
    { id: 5, label: tl.modal.step5Review },
  ]

  const GOAL_TILES = [
    {
      group: 'event' as ProductGroup,
      icon: Megaphone,
      title: '① Event',
      name: tl.modal.event.name,
      description: tl.modal.event.desc,
      color: 'text-event',
      bg: 'bg-event/10',
      border: 'border-event/30',
      activeBorder: 'border-event',
    },
    {
      group: 'awareness' as ProductGroup,
      icon: Users,
      title: '② Awareness',
      name: tl.modal.awareness.name,
      description: tl.modal.awareness.desc,
      color: 'text-awareness',
      bg: 'bg-awareness/10',
      border: 'border-awareness/30',
      activeBorder: 'border-awareness',
    },
    {
      group: 'direct' as ProductGroup,
      icon: ShoppingCart,
      title: '③ Direct',
      name: tl.modal.direct.name,
      description: tl.modal.direct.desc,
      color: 'text-direct',
      bg: 'bg-direct/10',
      border: 'border-direct/30',
      activeBorder: 'border-direct',
    },
  ]

  const MODE_TILES = [
    {
      mode: 'auto' as const,
      icon: Zap,
      label: tl.modal.modeAuto,
      desc: tl.modal.modeAutoDesc,
      color: 'text-info',
      bg: 'bg-info/10',
      border: 'border-info/30',
      activeBorder: 'border-info',
    },
    {
      mode: 'custom' as const,
      icon: Tag,
      label: tl.modal.modeCustom,
      desc: tl.modal.modeCustomDesc,
      color: 'text-[var(--text-secondary)]',
      bg: 'bg-[var(--surface-3)]',
      border: 'border-[var(--border-subtle)]',
      activeBorder: 'border-[var(--border-strong)]',
    },
  ]

  // ── AI plan suggestion ────────────────────────────────────────────────────
  const aiPlan = form.goal ? {
    event: { budget: 12000, channel: 'CPD Display + Ichiba Network', strategy: 'Max Reach', note: tl.modal.aiPlanNote },
    awareness: { budget: 9000, channel: 'TDA DSP + Meta', strategy: 'Target CPM', note: tl.modal.aiPlanNote },
    direct: { budget: 18000, channel: 'RPP Search + Google Shopping', strategy: 'Target ROAS 3.5x', note: tl.modal.aiPlanNote },
  }[form.goal] : null

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  // ── Validation per step ───────────────────────────────────────────────────
  const validateStep = useCallback((): boolean => {
    const errs: Partial<Record<keyof FormState, string>> = {}
    if (step === 1 && !form.goal) errs.goal = tl.modal.goalRequired
    if (step === 2) {
      if (!form.name.trim()) errs.name = tl.modal.campaignName
      const budget = Number(form.dailyBudget)
      if (isNaN(budget) || budget < 500) errs.dailyBudget = tl.modal.dailyBudget
      if (!form.startDate) errs.startDate = tl.modal.startDate
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }, [step, form, tl])

  const handleNext = () => { if (!validateStep()) return; if (step < 5) setStep((s) => s + 1) }
  const handleBack = () => { if (step > 1) setStep((s) => s - 1) }

  const addKeyword = () => {
    const text = form.keywordInput.trim()
    if (!text || form.keywords.some((k) => k.text === text)) return
    setForm((f) => ({
      ...f,
      keywords: [...f.keywords, {
        text,
        matchType: f.keywordMatchType,
        bid: f.keywordBid,
        ngStatus: checkNG(text),
      }],
      keywordInput: '',
      keywordBid: '',
    }))
  }

  const removeKeyword = (text: string) => {
    setForm((f) => ({ ...f, keywords: f.keywords.filter((k) => k.text !== text) }))
  }

  const toggleAudience = (id: string) => {
    setForm((f) => {
      const has = f.selectedAudiences.includes(id)
      return { ...f, selectedAudiences: has ? f.selectedAudiences.filter((a) => a !== id) : [...f.selectedAudiences, id] }
    })
  }

  const handleLaunch = () => {
    if (!form.goal) return
    const newCampaign: Campaign = {
      id: `cmp_${Date.now().toString().slice(-6)}`,
      merchantId: currentMerchant.id,
      name: form.name,
      productGroup: form.goal,
      status: 'review',
      channel: form.goal === 'event' ? 'CPD Display' : form.goal === 'awareness' ? 'TDA DSP' : 'RPP Search',
      mode: form.mode,
      dailyBudget: Number(form.dailyBudget),
      totalBudget: Number(form.dailyBudget) * 30,
      startDate: form.startDate,
      endDate: form.endDate || '',
      spend7d: 0, impressions7d: 0, clicks7d: 0, orders7d: 0,
      roas7d: null, reach7d: 0, ctr7d: 0, cpc7d: 0,
      bidStrategy: form.goal === 'event' ? 'Max Reach' : form.goal === 'awareness' ? 'Target CPM' : 'Target ROAS 3.5x',
      keywords: form.keywords.map((k) => ({ text: k.text, bid: k.bid ? Number(k.bid) : null, matchType: k.matchType, ngStatus: k.ngStatus, impressions7d: 0, clicks7d: 0, ctr7d: 0 })),
      extensions: [...(form.extGoogle ? ['google'] : []), ...(form.extMeta ? ['meta'] : [])],
      createdAt: new Date().toISOString().slice(0, 10),
    }
    addCampaign(newCampaign)
    showToast(tl.modal.launchedToast, 'success')
    handleClose()
  }

  const handleClose = () => { setStep(1); setForm(INITIAL_FORM); setErrors({}); onClose() }

  // ── Step indicator ────────────────────────────────────────────────────────
  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-0 px-6 py-4 border-b border-[var(--border-subtle)]">
      {STEPS.map((s, i) => {
        const done = step > s.id
        const active = step === s.id
        return (
          <div key={s.id} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors',
                done && 'bg-[var(--brand)] text-white',
                active && 'bg-[var(--brand)]/20 border-2 border-[var(--brand)] text-[var(--brand)]',
                !done && !active && 'bg-[var(--surface-3)] text-[var(--text-muted)]',
              )}>
                {done ? <CheckCircle2 size={14} /> : s.id}
              </div>
              <span className={cn('text-[10px] whitespace-nowrap', active ? 'text-[var(--brand)] font-medium' : 'text-[var(--text-muted)]')}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn('w-10 h-px mx-1 mb-5', step > s.id ? 'bg-[var(--brand)]' : 'bg-[var(--border-subtle)]')} />
            )}
          </div>
        )
      })}
    </div>
  )

  // ── Step renderers ────────────────────────────────────────────────────────

  const renderStep1 = () => (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3">
        {GOAL_TILES.map(({ group, icon: Icon, title, name, description, color, bg, border, activeBorder }) => {
          const active = form.goal === group
          return (
            <button
              key={group}
              onClick={() => setField('goal', group)}
              className={cn(
                'text-left flex items-start gap-4 p-4 rounded-xl border-2 transition-all',
                active ? `${activeBorder} ${bg}` : 'border-[var(--border-subtle)] hover:border-[var(--border-default)] bg-[var(--surface-3)] hover:bg-[var(--surface-hover)]',
              )}
            >
              <div className={cn('shrink-0 w-10 h-10 rounded-xl flex items-center justify-center border', bg, border)}>
                <Icon size={18} className={color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={cn('text-sm font-semibold', active ? color : 'text-[var(--text-primary)]')}>{title}</span>
                  <span className="text-xs text-[var(--text-muted)]">{name}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{description}</p>
              </div>
              <div className={cn(
                'shrink-0 w-4 h-4 rounded-full border-2 mt-1 transition-colors flex items-center justify-center',
                active ? 'border-[var(--brand)] bg-[var(--brand)]' : 'border-[var(--border-default)] bg-transparent',
              )}>
                {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
              </div>
            </button>
          )
        })}
      </div>
      {errors.goal && <p className="text-xs text-negative mt-1">{errors.goal}</p>}

      <div>
        <label className="block text-xs text-[var(--text-secondary)] mb-1.5">{tl.modal.goalPrompt}</label>
        <textarea
          value={form.aiPrompt}
          onChange={(e) => setField('aiPrompt', e.target.value)}
          placeholder={tl.modal.goalPlaceholder}
          rows={3}
          className="w-full bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-default)] resize-none transition-colors"
        />
      </div>
    </div>
  )

  const renderStep2 = () => (
    <div className="space-y-5">
      {aiPlan && (
        <div className="bg-event/8 border border-event/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-event" />
            <span className="text-sm font-medium text-event">{tl.modal.aiPlanTitle}</span>
            <span className="text-xs text-[var(--text-muted)] ml-auto">{form.goal ? groupLabel(form.goal) : ''}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <div className="text-[10px] text-[var(--text-muted)] mb-0.5">{tl.modal.recommendedBudget}</div>
              <div className="text-base font-semibold text-[var(--text-primary)]">¥{aiPlan.budget.toLocaleString()}/日</div>
            </div>
            <div>
              <div className="text-[10px] text-[var(--text-muted)] mb-0.5">{tl.modal.channel}</div>
              <div className="text-xs text-[var(--text-primary)]">{aiPlan.channel}</div>
            </div>
            <div className="col-span-2">
              <div className="text-[10px] text-[var(--text-muted)] mb-0.5">{tl.modal.bidStrategy}</div>
              <div className="text-xs text-[var(--text-primary)]">{aiPlan.strategy}</div>
            </div>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">{aiPlan.note}</p>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            {tl.modal.campaignName} <span className="text-negative">*</span>
          </label>
          <input
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="例: 夏糸コレクション2026 — RPP検索"
            className={cn(
              'w-full bg-[var(--surface-3)] border rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-strong)] transition-colors',
              errors.name ? 'border-negative' : 'border-[var(--border-subtle)]',
            )}
          />
          {errors.name && <p className="text-xs text-negative mt-1">{errors.name}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {tl.modal.dailyBudget} <span className="text-negative">*</span>
            </label>
            <input
              type="number"
              value={form.dailyBudget}
              onChange={(e) => setField('dailyBudget', e.target.value)}
              min={500}
              placeholder="15000"
              className={cn(
                'w-full bg-[var(--surface-3)] border rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--border-strong)] transition-colors',
                errors.dailyBudget ? 'border-negative' : 'border-[var(--border-subtle)]',
              )}
            />
            {errors.dailyBudget && <p className="text-xs text-negative mt-1">{errors.dailyBudget}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{tl.modal.monthlyEstimate}</label>
            <div className="w-full bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm text-[var(--text-muted)]">
              ¥{(Number(form.dailyBudget || 0) * 30).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              {tl.modal.startDate} <span className="text-negative">*</span>
            </label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setField('startDate', e.target.value)}
              className={cn(
                'w-full bg-[var(--surface-3)] border rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)] transition-colors',
                errors.startDate ? 'border-negative' : 'border-[var(--border-subtle)]',
              )}
            />
            {errors.startDate && <p className="text-xs text-negative mt-1">{errors.startDate}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{tl.modal.endDate}</label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setField('endDate', e.target.value)}
              min={form.startDate}
              className="w-full bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)] transition-colors"
            />
          </div>
        </div>
      </div>
    </div>
  )

  const renderStep3 = () => (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-[var(--text-primary)] mb-3">{tl.modal.modeTitle}</p>
        <div className="grid grid-cols-2 gap-3">
          {MODE_TILES.map(({ mode, icon: Icon, label, desc, color, bg, border, activeBorder }) => {
            const active = form.mode === mode
            return (
              <button
                key={mode}
                onClick={() => setField('mode', mode)}
                className={cn(
                  'text-left flex flex-col gap-3 p-4 rounded-xl border-2 transition-all',
                  active ? `${activeBorder} ${bg}` : 'border-[var(--border-subtle)] bg-[var(--surface-3)] hover:border-[var(--border-default)] hover:bg-[var(--surface-hover)]',
                )}
              >
                <div className="flex items-center gap-2">
                  <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center border', bg, border)}>
                    <Icon size={15} className={color} />
                  </div>
                  <span className={cn('text-sm font-semibold', active ? color : 'text-[var(--text-primary)]')}>{label}</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{desc}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* Extensions — scoped per product group */}
      {form.goal === 'direct' && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[var(--text-secondary)]">{tl.modal.extensions}</p>
          <div className="flex items-center justify-between p-3 bg-[var(--surface-3)] rounded-xl border border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[rgba(66,133,244,0.15)] flex items-center justify-center">
                <span className="text-xs font-bold text-[#4285F4]">G</span>
              </div>
              <div>
                <div className="text-sm text-[var(--text-primary)]">{tl.modal.googleExt}</div>
                <div className="text-xs text-[var(--text-muted)]">RPP-EXP — Google Shoppingへの外部配信拡張 (Direct専用)</div>
              </div>
            </div>
            <Switch.Root
              checked={form.extGoogle}
              onCheckedChange={(v) => setField('extGoogle', v)}
              className={cn('w-9 h-5 rounded-full transition-colors outline-none cursor-pointer', form.extGoogle ? 'bg-[var(--brand)]' : 'bg-[var(--surface-hover)] border border-[var(--border-default)]')}
            >
              <Switch.Thumb className={cn('block w-4 h-4 rounded-full bg-white shadow-sm transition-transform', form.extGoogle ? 'translate-x-4' : 'translate-x-0.5')} />
            </Switch.Root>
          </div>
        </div>
      )}

      {form.goal === 'awareness' && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[var(--text-secondary)]">{tl.modal.extensions}</p>
          <div className="flex items-center justify-between p-3 bg-[var(--surface-3)] rounded-xl border border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-[rgba(24,119,242,0.15)] flex items-center justify-center">
                <span className="text-xs font-bold text-[#1877F2]">f</span>
              </div>
              <div>
                <div className="text-sm text-[var(--text-primary)]">{tl.modal.metaExt}</div>
                <div className="text-xs text-[var(--text-muted)]">TDA-EXP — Meta/Criteoへの外部配信拡張 (Awareness専用)</div>
              </div>
            </div>
            <Switch.Root
              checked={form.extMeta}
              onCheckedChange={(v) => setField('extMeta', v)}
              className={cn('w-9 h-5 rounded-full transition-colors outline-none cursor-pointer', form.extMeta ? 'bg-[var(--brand)]' : 'bg-[var(--surface-hover)] border border-[var(--border-default)]')}
            >
              <Switch.Thumb className={cn('block w-4 h-4 rounded-full bg-white shadow-sm transition-transform', form.extMeta ? 'translate-x-4' : 'translate-x-0.5')} />
            </Switch.Root>
          </div>
        </div>
      )}

      {form.goal === 'event' && (
        <div className="p-3 bg-[var(--surface-3)] rounded-xl border border-[var(--border-subtle)]">
          <p className="text-xs text-[var(--text-muted)]">CPD固定枠はプレミアム在庫 (楽天市場内) のみへの配信です。外部メディア拡張はこの製品グループでは利用できません。</p>
        </div>
      )}
    </div>
  )

  const renderStep4 = () => {
    if (form.goal === 'event') {
      return (
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[var(--text-secondary)] mb-3">{tl.modal.creativeBanner}</p>
            <div
              className={cn(
                'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
                form.bannerFile ? 'border-[var(--brand)] bg-[var(--brand)]/5' : 'border-[var(--border-default)] hover:border-[var(--border-strong)] bg-[var(--surface-3)]',
              )}
              onClick={() => setField('bannerFile', 'banner_sample.png')}
            >
              {form.bannerFile ? (
                <div className="space-y-2">
                  <CheckCircle2 size={24} className="text-[var(--brand)] mx-auto" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">{form.bannerFile}</p>
                  <button onClick={(e) => { e.stopPropagation(); setField('bannerFile', null) }} className="text-xs text-[var(--text-muted)] hover:text-negative transition-colors">
                    {tl.common.delete}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload size={22} className="text-[var(--text-muted)] mx-auto" />
                  <p className="text-sm text-[var(--text-secondary)]">クリックしてバナーをアップロード</p>
                  <p className="text-xs text-[var(--text-muted)]">728×90 / 300×250 / 160×600 px · PNG/JPG · 最大5MB</p>
                </div>
              )}
            </div>
          </div>
          <div className="p-3 bg-event/8 border border-event/30 rounded-xl">
            <p className="text-xs text-[var(--text-secondary)]">
              <span className="text-event font-medium">CPDディスプレイ形式</span> — 楽天市場トップ・カテゴリページに掲載。クリエイティブ審査: 最大60分。承認後に自動配信開始。
            </p>
          </div>
        </div>
      )
    }

    if (form.goal === 'awareness') {
      return (
        <div className="space-y-4">
          <div>
            <p className="text-sm text-[var(--text-secondary)] mb-3">{tl.modal.creativeAudience}</p>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {audienceData.map((aud) => {
                const selected = form.selectedAudiences.includes(aud.id)
                return (
                  <button
                    key={aud.id}
                    onClick={() => toggleAudience(aud.id)}
                    className={cn(
                      'w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all',
                      selected ? 'border-awareness bg-awareness/10' : 'border-[var(--border-subtle)] bg-[var(--surface-3)] hover:border-[var(--border-default)] hover:bg-[var(--surface-hover)]',
                    )}
                  >
                    <div className={cn('w-4 h-4 rounded border-2 flex items-center justify-center shrink-0', selected ? 'border-awareness bg-awareness' : 'border-[var(--border-default)]')}>
                      {selected && <CheckCircle2 size={10} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-[var(--text-primary)] truncate">{aud.name}</div>
                      <div className="text-xs text-[var(--text-muted)]">{aud.description}</div>
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] tabular-nums shrink-0">
                      {aud.size >= 1_000_000 ? `${(aud.size / 1_000_000).toFixed(1)}M` : `${(aud.size / 1000).toFixed(0)}k`}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )
    }

    // direct — keyword table with match type + CPC (manual mode shows CPC column)
    const isManual = form.mode === 'custom'
    const inputCls = 'bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--brand)] transition-colors w-full'
    const matchLabels: Record<'broad' | 'phrase' | 'exact', string> = {
      broad: tl.campaignDetail.matchBroad,
      phrase: tl.campaignDetail.matchPhrase,
      exact: tl.campaignDetail.matchExact,
    }

    return (
      <div className="space-y-4">
        {isManual && (
          <div className="flex items-start gap-2 p-3 bg-info/10 border border-info/30 rounded-xl">
            <Tag size={13} className="text-info shrink-0 mt-0.5" />
            <p className="text-xs text-info">{tl.campaignDetail.manualBidNote}</p>
          </div>
        )}

        <div>
          <p className="text-sm text-[var(--text-secondary)] mb-2">{tl.modal.creativeKeywords}</p>

          {/* Input row */}
          <div className={cn('grid gap-2 mb-2', isManual ? 'grid-cols-[1fr_100px_80px_auto]' : 'grid-cols-[1fr_120px_auto]')}>
            <input
              value={form.keywordInput}
              onChange={(e) => setField('keywordInput', e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
              placeholder="キーワードを入力…"
              className={inputCls}
            />
            <select
              value={form.keywordMatchType}
              onChange={(e) => setField('keywordMatchType', e.target.value as 'broad' | 'phrase' | 'exact')}
              className={inputCls}
            >
              <option value="broad">{tl.campaignDetail.matchBroad}</option>
              <option value="phrase">{tl.campaignDetail.matchPhrase}</option>
              <option value="exact">{tl.campaignDetail.matchExact}</option>
            </select>
            {isManual && (
              <input
                type="number"
                value={form.keywordBid}
                onChange={(e) => setField('keywordBid', e.target.value)}
                placeholder="CPC ¥"
                min={1}
                className={inputCls}
              />
            )}
            <button
              onClick={addKeyword}
              disabled={!form.keywordInput.trim()}
              className="px-3 py-1.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs rounded-lg transition-colors disabled:opacity-40"
            >
              {tl.campaignDetail.add}
            </button>
          </div>

          {/* Keyword table */}
          {form.keywords.length > 0 && (
            <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                    <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">キーワード</th>
                    <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium w-24">{tl.campaignDetail.matchType}</th>
                    {isManual && <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium w-20">{tl.campaignDetail.bidCpc}</th>}
                    <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium w-20">NG</th>
                    <th className="w-8 px-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {form.keywords.map((kw) => (
                    <tr key={kw.text} className="bg-[var(--surface-2)]">
                      <td className="px-3 py-2 text-[var(--text-primary)]">{kw.text}</td>
                      <td className="px-3 py-2">
                        <span className="text-2xs px-1.5 py-0.5 rounded bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                          {matchLabels[kw.matchType]}
                        </span>
                      </td>
                      {isManual && (
                        <td className="px-3 py-2 text-[var(--text-secondary)] tabular-nums">
                          {kw.bid ? `¥${kw.bid}` : <span className="text-[var(--text-muted)]">{tl.campaignDetail.bidCpcAuto}</span>}
                        </td>
                      )}
                      <td className="px-3 py-2">
                        <span className={cn('text-2xs px-1.5 py-0.5 rounded border font-medium',
                          kw.ngStatus === 'ok' && 'bg-positive/10 text-positive border-positive/30',
                          kw.ngStatus === 'review' && 'bg-warning/10 text-warning border-warning/30',
                          kw.ngStatus === 'blocked' && 'bg-negative/10 text-negative border-negative/30',
                        )}>
                          {kw.ngStatus === 'ok' ? 'OK' : kw.ngStatus === 'review' ? '審査' : 'NG'}
                        </span>
                      </td>
                      <td className="px-2 py-2">
                        <button onClick={() => removeKeyword(kw.text)} className="text-[var(--text-muted)] hover:text-negative transition-colors">
                          <X size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {form.keywords.some((k) => k.ngStatus !== 'ok') && (
            <div className="mt-2 flex items-start gap-2 p-2.5 bg-warning/10 border border-warning/30 rounded-xl">
              <AlertTriangle size={12} className="text-warning shrink-0 mt-0.5" />
              <p className="text-xs text-[var(--text-secondary)]">
                審査フラグのあるキーワードは配信前に追加確認が行われます。ブロック済みキーワードは配信されません。
              </p>
            </div>
          )}
        </div>

        <div className="p-3 bg-direct/8 border border-direct/30 rounded-xl">
          <p className="text-xs text-[var(--text-secondary)]">
            <span className="text-direct font-medium">RPP検索広告</span> — 楽天市場の検索結果上位に掲載。ブロードマッチはAIが関連クエリに自動拡張。審査: 最大25分。
          </p>
        </div>
      </div>
    )
  }

  const renderStep5 = () => {
    const budget = Number(form.dailyBudget || 0)
    const extensions = [...(form.extGoogle ? [tl.modal.googleExt] : []), ...(form.extMeta ? [tl.modal.metaExt] : [])]

    return (
      <div className="space-y-4">
        <div className="bg-[var(--surface-3)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
            <h3 className="text-sm font-medium text-[var(--text-primary)]">{tl.modal.reviewTitle}</h3>
          </div>
          <dl className="divide-y divide-[var(--border-subtle)]">
            {[
              { label: tl.modal.campaignName, value: form.name || '—' },
              { label: tl.modal.step1Goal, value: form.goal ? groupLabel(form.goal) : '—' },
              { label: tl.modal.dailyBudget, value: `¥${budget.toLocaleString()}/日 (月推計 ¥${(budget * 30).toLocaleString()})` },
              { label: tl.modal.step3Mode, value: form.mode === 'auto' ? tl.modal.modeAuto : tl.modal.modeCustom },
              { label: tl.modal.startDate, value: form.startDate || '—' },
              { label: tl.modal.endDate, value: form.endDate || tl.common.none },
              { label: tl.modal.extensions, value: extensions.length > 0 ? extensions.join(', ') : tl.common.none },
              form.goal === 'direct' && { label: tl.modal.creativeKeywords, value: `${form.keywords.length} 件 (NG: ${form.keywords.filter((k) => k.ngStatus !== 'ok').length} 件)` },
              form.goal === 'awareness' && { label: tl.modal.creativeAudience, value: `${form.selectedAudiences.length} セグメント` },
            ].filter(Boolean).map((item) => {
              const { label, value } = item as { label: string; value: string }
              return (
                <div key={label} className="flex px-4 py-2.5 gap-4">
                  <dt className="text-xs text-[var(--text-muted)] w-32 shrink-0">{label}</dt>
                  <dd className="text-xs text-[var(--text-primary)]">{value}</dd>
                </div>
              )
            })}
          </dl>
        </div>

        <div className="flex items-start gap-2 p-3 bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-xl">
          <Sparkles size={13} className="text-event shrink-0 mt-0.5" />
          <p className="text-xs text-[var(--text-secondary)]">{tl.modal.reviewSla}</p>
        </div>
      </div>
    )
  }

  const stepContent: Record<number, React.ReactNode> = {
    1: renderStep1(),
    2: renderStep2(),
    3: renderStep3(),
    4: renderStep4(),
    5: renderStep5(),
  }

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-40 animate-fade-in" />
        <Dialog.Content
          className="fixed z-50 inset-0 flex items-center justify-center p-4"
          aria-labelledby={`${uid}-title`}
        >
          <div className="bg-[var(--surface-1)] rounded-2xl shadow-modal border border-[var(--border-default)] w-full max-w-lg max-h-[90vh] flex flex-col animate-slide-up">

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] shrink-0">
              <Dialog.Title id={`${uid}-title`} className="font-display text-lg font-semibold text-[var(--text-primary)]">
                {tl.modal.newCampaign}
              </Dialog.Title>
              <Dialog.Close asChild>
                <button onClick={handleClose} className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-colors">
                  <X size={16} />
                </button>
              </Dialog.Close>
            </div>

            {/* Step indicator */}
            <StepIndicator />

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {stepContent[step]}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--border-subtle)] shrink-0">
              <button
                onClick={handleBack}
                disabled={step === 1}
                className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg hover:bg-[var(--surface-3)] transition-colors"
              >
                <ChevronLeft size={14} />
                {tl.modal.back}
              </button>

              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--text-muted)]">{step} / {STEPS.length}</span>

                {step < 5 ? (
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-1.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium px-5 py-1.5 rounded-xl shadow-sm transition-colors"
                  >
                    {tl.modal.continue}
                    <ChevronRight size={14} />
                  </button>
                ) : (
                  <button
                    onClick={handleLaunch}
                    className="flex items-center gap-1.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium px-5 py-1.5 rounded-xl shadow-sm transition-colors"
                  >
                    <Zap size={13} />
                    {tl.modal.launch}
                  </button>
                )}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
