'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import * as Switch from '@radix-ui/react-switch'
import {
  ArrowLeft, Pencil, Check, X, ChevronRight, Plus, Zap, Eye, Target,
  AlertTriangle, Package, Ban, Tag, Upload, Sparkles, Activity,
  Users, Clock, Shield, TrendingUp, Settings2, ChevronDown, ChevronUp,
  Sliders, CheckCircle2,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { ngRules, audienceData } from '@/lib/data'
import { cn, formatCurrency, formatNumber, groupColors, statusConfig } from '@/lib/utils'
import type { Campaign, Keyword, ItemBid, ExcludeItem, BidMultiplier } from '@/lib/types'

// ── helpers ──────────────────────────────────────────────────────────────────

function validateKeyword(text: string): 'ok' | 'review' | 'blocked' {
  for (const rule of ngRules) {
    const re = new RegExp(rule.pattern)
    if (re.test(text)) return rule.action === 'block' ? 'blocked' : 'review'
  }
  return 'ok'
}

const ngColor: Record<string, string> = {
  ok: 'bg-positive/10 text-positive border-positive/30',
  review: 'bg-warning/10 text-warning border-warning/30',
  blocked: 'bg-negative/10 text-negative border-negative/30',
}

const activityIcon: Record<string, React.ReactNode> = {
  bid: <TrendingUp size={11} />,
  budget: <Target size={11} />,
  keyword: <Tag size={11} />,
  ng: <Shield size={11} />,
  roas: <Zap size={11} />,
  pacing: <Clock size={11} />,
  item: <Package size={11} />,
}

// ── sub-components ────────────────────────────────────────────────────────────

function KpiCard({ label, value, sub, icon }: { label: string; value: string; sub?: string; icon: React.ReactNode }) {
  return (
    <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-4 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--text-muted)]">{label}</span>
        <span className="text-[var(--text-muted)]">{icon}</span>
      </div>
      <p className="text-xl font-display font-semibold text-[var(--text-primary)]">{value}</p>
      {sub && <p className="text-xs text-[var(--text-muted)]">{sub}</p>}
    </div>
  )
}

function EditableTitle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => { if (editing) inputRef.current?.focus() }, [editing])

  function commit() { if (draft.trim()) onChange(draft.trim()); setEditing(false) }
  function cancel() { setDraft(value); setEditing(false) }

  if (editing) {
    return (
      <div className="flex items-center gap-2">
        <input ref={inputRef} value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') cancel() }}
          className="bg-[var(--surface-3)] border border-[var(--border-default)] rounded-lg px-3 py-1.5 text-xl font-display font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] min-w-0 w-full max-w-lg transition-colors"
        />
        <button onClick={commit} className="p-1.5 rounded hover:bg-positive/10 text-positive transition-colors"><Check size={16} /></button>
        <button onClick={cancel} className="p-1.5 rounded hover:bg-negative/10 text-negative transition-colors"><X size={16} /></button>
      </div>
    )
  }
  return (
    <button onClick={() => setEditing(true)}
      className="group flex items-center gap-2 text-xl font-display font-semibold text-[var(--text-primary)] hover:text-white transition-colors">
      {value}
      <Pencil size={14} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  )
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs text-[var(--text-muted)]">{label}</label>
      {children}
    </div>
  )
}

function SectionHeader({ icon, title, note, count }: { icon: React.ReactNode; title: string; note?: string; count?: number }) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[var(--text-muted)]">{icon}</span>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h2>
        </div>
        {note && <p className="text-2xs text-[var(--text-muted)] mt-0.5 ml-5">{note}</p>}
      </div>
      {count !== undefined && <span className="text-xs text-[var(--text-muted)] shrink-0">{count} 件</span>}
    </div>
  )
}

function AutoBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-2xs px-1.5 py-0.5 rounded border bg-info/10 text-info border-info/30 font-medium">
      <Zap size={9} />
      {label}
    </span>
  )
}

function SpendTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-xl px-3 py-2 shadow-modal text-xs">
      <p className="text-[var(--text-muted)] mb-1">{label}</p>
      <p className="text-[var(--text-primary)] font-medium">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

function buildSpendChartData(campaign: Campaign) {
  const days = ['月', '火', '水', '木', '金', '土', '日']
  const base = campaign.spend7d / 7
  return days.map((day, i) => ({ day, spend: Math.round(base * (0.75 + 0.5 * ((i * 3 + 7) % 10) / 10)) }))
}

// ── input class ───────────────────────────────────────────────────────────────
const inputCls = 'bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors w-full'
const inputXs = 'bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors w-full'

// ── DAYS_OF_WEEK schedule grid ────────────────────────────────────────────────
const DAYS = ['月', '火', '水', '木', '金', '土', '日']
const HOURS = [0, 6, 9, 12, 15, 18, 21]

// ── main component ────────────────────────────────────────────────────────────
export default function CampaignDetailPage() {
  const params = useParams()
  const id = params.id as string

  const { campaigns, updateCampaign, showToast, language } = useAppStore()
  const tl = t(language)
  const campaign = campaigns.find((c) => c.id === id)

  // ── editable state ────────────────────────────────────────────────────────
  const [name, setName] = useState(campaign?.name ?? '')
  const [dailyBudget, setDailyBudget] = useState(String(campaign?.dailyBudget ?? ''))
  const [totalBudget, setTotalBudget] = useState(String(campaign?.totalBudget ?? ''))
  const [bidStrategy, setBidStrategy] = useState(campaign?.bidStrategy ?? '')
  const [startDate, setStartDate] = useState(campaign?.startDate ?? '')
  const [endDate, setEndDate] = useState(campaign?.endDate ?? '')
  const [mode, setMode] = useState(campaign?.mode ?? 'auto')
  const [googleOn, setGoogleOn] = useState(campaign?.extensions.includes('google') ?? false)
  const [metaOn, setMetaOn] = useState(campaign?.extensions.includes('meta') ?? false)
  const [keywords, setKeywords] = useState<Keyword[]>(campaign?.keywords ?? [])
  const [kwInput, setKwInput] = useState('')
  const [kwMatchType, setKwMatchType] = useState<'broad' | 'phrase' | 'exact'>('broad')
  const [kwBid, setKwBid] = useState('')
  const kwStatus = kwInput.trim() ? validateKeyword(kwInput.trim()) : 'ok'
  const [itemBids, setItemBids] = useState<ItemBid[]>(campaign?.itemBids ?? [])
  const [excludeItems, setExcludeItems] = useState<ExcludeItem[]>(campaign?.excludeItems ?? [])
  const [bidMultipliers, setBidMultipliers] = useState<BidMultiplier[]>(campaign?.bidMultipliers ?? [])
  const [audienceIds, setAudienceIds] = useState<string[]>(campaign?.audienceIds ?? [])
  const [dismissedRecs, setDismissedRecs] = useState<Set<string>>(new Set())
  const [appliedRecs, setAppliedRecs] = useState<Set<string>>(new Set())
  const [scheduleMode, setScheduleMode] = useState<'allday' | 'custom'>('allday')
  const [saving, setSaving] = useState(false)

  // new item bid form
  const [newItemId, setNewItemId] = useState('')
  const [newItemName, setNewItemName] = useState('')
  const [newItemCpc, setNewItemCpc] = useState('')
  // new exclude form
  const [newExcId, setNewExcId] = useState('')
  const [newExcName, setNewExcName] = useState('')
  const [newExcReason, setNewExcReason] = useState('')

  useEffect(() => {
    if (campaign) {
      setName(campaign.name)
      setDailyBudget(String(campaign.dailyBudget))
      setTotalBudget(String(campaign.totalBudget))
      setBidStrategy(campaign.bidStrategy)
      setStartDate(campaign.startDate)
      setEndDate(campaign.endDate)
      setMode(campaign.mode)
      setGoogleOn(campaign.extensions.includes('google'))
      setMetaOn(campaign.extensions.includes('meta'))
      setKeywords(campaign.keywords ?? [])
      setItemBids(campaign.itemBids ?? [])
      setExcludeItems(campaign.excludeItems ?? [])
      setBidMultipliers(campaign.bidMultipliers ?? [])
      setAudienceIds(campaign.audienceIds ?? [])
    }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!campaign) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-[var(--text-muted)]">{tl.campaignDetail.notFound}: {id}</p>
        <Link href="/merchant/campaigns" className="text-[var(--brand)] hover:underline text-sm">{tl.campaignDetail.back}</Link>
      </div>
    )
  }

  const isLive = campaign.status === 'live'
  const isManual = mode === 'manual'
  const isDirectRPP = campaign.productGroup === 'direct'
  const isAwareness = campaign.productGroup === 'awareness'
  const showKeywords = ['direct', 'awareness'].includes(campaign.productGroup)
  const budgetPct = campaign.totalBudget > 0 ? (campaign.spend7d * 7) / campaign.totalBudget : 0
  const showBudgetAlert = budgetPct >= 0.9
  const spendChartData = buildSpendChartData(campaign)
  const gc = groupColors[campaign.productGroup]
  const sc = statusConfig[campaign.status]
  const ngLabel: Record<string, string> = { ok: 'OK', review: tl.status.review, blocked: tl.admin.block }
  const visibleRecs = (campaign.aiRecommendations ?? []).filter(r => !dismissedRecs.has(r.id))
  const matchLabels = { broad: tl.campaignDetail.matchBroad, phrase: tl.campaignDetail.matchPhrase, exact: tl.campaignDetail.matchExact }

  // ── handlers ───────────────────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const c = campaign!

  function handleTogglePause() {
    const nextStatus = isLive ? 'paused' : 'live'
    updateCampaign(c.id, { status: nextStatus })
    showToast(nextStatus === 'paused' ? tl.campaignDetail.pausedToast : tl.campaignDetail.resumedToast, 'success')
  }

  function handleSave() {
    setSaving(true)
    const extensions: string[] = []
    if (googleOn) extensions.push('google')
    if (metaOn) extensions.push('meta')
    updateCampaign(c.id, {
      name, dailyBudget: Number(dailyBudget) || c.dailyBudget,
      totalBudget: Number(totalBudget) || c.totalBudget,
      bidStrategy, startDate, endDate, mode: mode as 'auto' | 'semi' | 'manual',
      keywords, itemBids, excludeItems, bidMultipliers, audienceIds, extensions,
    })
    setTimeout(() => { setSaving(false); showToast(tl.campaignDetail.savedToast, 'success') }, 600)
  }

  function addKeyword() {
    const text = kwInput.trim()
    if (!text) return
    const status = validateKeyword(text)
    if (status === 'blocked') { showToast(tl.campaignDetail.kwBlockedToast, 'error'); return }
    if (status === 'review') showToast(tl.campaignDetail.kwReviewToast, 'info')
    setKeywords((prev) => [...prev, { text, bid: kwBid ? Number(kwBid) : null, matchType: kwMatchType, ngStatus: status, impressions7d: 0, clicks7d: 0, ctr7d: 0 }])
    setKwInput(''); setKwBid('')
    if (status === 'ok') showToast(tl.campaignDetail.kwAddedToast, 'success')
  }
  function removeKeyword(idx: number) { setKeywords((prev) => prev.filter((_, i) => i !== idx)) }

  function addItemBid() {
    if (!newItemId.trim() || !newItemName.trim() || !newItemCpc) return
    setItemBids((prev) => [...prev, { itemId: newItemId.trim(), itemName: newItemName.trim(), cpc: Number(newItemCpc) }])
    setNewItemId(''); setNewItemName(''); setNewItemCpc('')
    showToast('アイテム入札を追加しました', 'success')
  }
  function removeItemBid(itemId: string) { setItemBids((prev) => prev.filter((b) => b.itemId !== itemId)) }

  function addExcludeItem() {
    if (!newExcId.trim() || !newExcName.trim()) return
    setExcludeItems((prev) => [...prev, { itemId: newExcId.trim(), itemName: newExcName.trim(), reason: newExcReason.trim() || '—' }])
    setNewExcId(''); setNewExcName(''); setNewExcReason('')
    showToast('除外アイテムを追加しました', 'success')
  }
  function removeExcludeItem(itemId: string) { setExcludeItems((prev) => prev.filter((e) => e.itemId !== itemId)) }

  function toggleMultiplier(id: string) {
    setBidMultipliers((prev) => prev.map((m) => m.id === id ? { ...m, active: !m.active } : m))
  }
  function updateMultiplierValue(id: string, value: number) {
    setBidMultipliers((prev) => prev.map((m) => m.id === id ? { ...m, multiplier: value } : m))
  }
  function toggleAudience(audId: string) {
    setAudienceIds((prev) => prev.includes(audId) ? prev.filter(a => a !== audId) : [...prev, audId])
  }
  function applyRec(recId: string) {
    setAppliedRecs((prev) => new Set([...prev, recId]))
    showToast('AI推奨を適用しました', 'success')
  }
  function dismissRec(recId: string) {
    setDismissedRecs((prev) => new Set([...prev, recId]))
  }

  const kpiCards = [
    { label: tl.kpi.spend, value: formatCurrency(campaign.spend7d), sub: `${tl.kpi.avgCpc} ${formatCurrency(Math.round(campaign.cpc7d))}`, icon: <Target size={14} /> },
    {
      label: isDirectRPP ? tl.kpi.roas : tl.kpi.reach,
      value: isDirectRPP ? (campaign.roas7d != null ? `${campaign.roas7d.toFixed(1)}x` : 'N/A') : formatNumber(campaign.reach7d),
      sub: isDirectRPP ? campaign.bidStrategy : tl.campaignDetail.performance,
      icon: <Zap size={14} />,
    },
    { label: tl.kpi.impressions, value: formatNumber(campaign.impressions7d), sub: `${tl.kpi.ctr} ${campaign.ctr7d.toFixed(1)}%`, icon: <Eye size={14} /> },
    { label: tl.kpi.clicks, value: formatNumber(campaign.clicks7d), sub: `${tl.kpi.orders} ${campaign.orders7d}`, icon: <ChevronRight size={14} /> },
  ]

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* back */}
      <div>
        <Link href="/merchant/campaigns"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
          <ArrowLeft size={14} />{tl.campaignDetail.back}
        </Link>
      </div>

      {/* title row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded border', gc.bg, gc.text, gc.border)}>{gc.label}</span>
            <span className={cn('inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border', sc.bg, sc.text)}>
              <span className={cn('w-1.5 h-1.5 rounded-full', sc.dot, campaign.status === 'live' && 'animate-pulse-dot')} />
              {sc.label}
            </span>
            {!isManual && <AutoBadge label="AI最適化中" />}
          </div>
          <EditableTitle value={name} onChange={setName} />
          <p className="text-xs text-[var(--text-muted)]">{campaign.channel} · {campaign.createdAt}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={handleTogglePause}
            className={cn('h-9 px-4 rounded-lg text-sm font-medium transition-all',
              isLive ? 'bg-warning/10 text-warning border border-warning/30 hover:bg-warning/20'
                : 'bg-positive/10 text-positive border border-positive/30 hover:bg-positive/20')}>
            {isLive ? tl.campaignDetail.pause : tl.campaignDetail.resume}
          </button>
          <button onClick={handleSave} disabled={saving}
            className="h-9 px-4 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all disabled:opacity-60">
            {saving ? tl.campaignDetail.saving : tl.campaignDetail.save}
          </button>
        </div>
      </div>

      {/* alerts */}
      {showBudgetAlert && (
        <div role="alert" className="flex items-center gap-3 px-4 py-3 rounded-xl border bg-warning/10 border-warning/40 text-warning">
          <AlertTriangle size={15} className="shrink-0" />
          <p className="text-sm flex-1">{tl.campaignDetail.budgetAlert}</p>
          <Link href="/merchant/billing" className="text-xs font-medium underline hover:opacity-80">予算を追加 →</Link>
        </div>
      )}
      {isManual && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border bg-info/10 border-info/30 text-info text-xs">
          <Sliders size={13} className="shrink-0" />
          {tl.campaignDetail.manualBidNote}
        </div>
      )}
      {!isManual && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl border bg-[var(--surface-2)] border-[var(--border-subtle)]">
          <Zap size={14} className="text-info shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[var(--text-primary)] mb-0.5">{tl.campaignDetail.autoMode}</p>
            <p className="text-2xs text-[var(--text-muted)]">{tl.campaignDetail.autoModeDesc}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* ── LEFT COLUMN ─────────────────────────────────────── */}
        <div className="flex flex-col gap-6">

          {/* Performance KPIs + chart */}
          <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.campaignDetail.performance}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {kpiCards.map((k) => <KpiCard key={k.label} {...k} />)}
            </div>
            <div>
              <p className="text-xs text-[var(--text-muted)] mb-3">{tl.reports.dailyChart}</p>
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={spendChartData} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: '#8B90A7', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => formatCurrency(v, true)} tick={{ fill: '#8B90A7', fontSize: 10 }} axisLine={false} tickLine={false} width={52} />
                  <Tooltip content={<SpendTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                  <Bar dataKey="spend" fill="#BF0000" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {/* Fraud protection notice (RPP Direct) */}
            {isDirectRPP && (
              <div className="flex items-center gap-2 text-2xs text-[var(--text-muted)] border-t border-[var(--border-subtle)] pt-3">
                <Shield size={11} className="text-positive shrink-0" />
                {tl.campaignDetail.fraudNote}
              </div>
            )}
          </section>

          {/* AI Recommendations */}
          {visibleRecs.length > 0 && (
            <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-3">
              <SectionHeader icon={<Sparkles size={15} />} title={tl.campaignDetail.aiRecommendations} note={tl.campaignDetail.aiRecommendationsNote} />
              <div className="flex flex-col gap-2">
                {visibleRecs.map((rec) => {
                  const applied = appliedRecs.has(rec.id)
                  return (
                    <div key={rec.id} className={cn(
                      'flex items-start gap-3 p-3 rounded-xl border transition-all',
                      applied ? 'bg-positive/8 border-positive/30' : 'bg-[var(--surface-3)] border-[var(--border-subtle)]'
                    )}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-xs font-medium text-[var(--text-primary)]">{rec.title}</span>
                          {applied && <span className="text-2xs text-positive flex items-center gap-0.5"><CheckCircle2 size={10} />適用済み</span>}
                        </div>
                        <div className="flex flex-wrap gap-3 text-2xs text-[var(--text-muted)]">
                          {rec.currentValue && <span>{tl.campaignDetail.recCurrent}: <span className="text-[var(--text-secondary)]">{rec.currentValue}</span></span>}
                          {rec.recommendedValue && <span>{tl.campaignDetail.recRecommended}: <span className="text-info font-medium">{rec.recommendedValue}</span></span>}
                          <span>{tl.campaignDetail.recImpact}: <span className="text-positive font-medium">{rec.expectedImpact}</span></span>
                          <span>{tl.campaignDetail.recConfidence}: <span className={cn(rec.confidence >= 80 ? 'text-positive' : rec.confidence >= 70 ? 'text-warning' : 'text-[var(--text-secondary)]')}>{rec.confidence}%</span></span>
                        </div>
                      </div>
                      {!applied && (
                        <div className="flex gap-1.5 shrink-0">
                          <button onClick={() => applyRec(rec.id)}
                            className="h-7 px-2.5 rounded-lg text-2xs font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-colors">
                            {tl.campaignDetail.applyRec}
                          </button>
                          <button onClick={() => dismissRec(rec.id)}
                            className="h-7 px-2 rounded-lg text-2xs text-[var(--text-muted)] hover:text-negative bg-[var(--surface-2)] border border-[var(--border-subtle)] transition-colors">
                            <X size={11} />
                          </button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* Auto Activity Log — visible always, more prominent in auto mode */}
          {(campaign.autoActivities ?? []).length > 0 && (
            <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-3">
              <SectionHeader icon={<Activity size={15} />} title={tl.campaignDetail.autoActivity} note={tl.campaignDetail.autoActivityNote} />
              <div className="flex flex-col gap-1">
                {(campaign.autoActivities ?? []).map((act, i) => (
                  <div key={i} className="flex items-start gap-3 py-2.5 border-b border-[var(--border-subtle)] last:border-0">
                    <div className={cn(
                      'w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
                      isManual ? 'bg-[var(--surface-3)] text-[var(--text-muted)]' : 'bg-info/15 text-info'
                    )}>
                      {activityIcon[act.type] ?? <Activity size={11} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-[var(--text-primary)]">{act.action}</span>
                        {!isManual && <AutoBadge label="自動" />}
                      </div>
                      <p className="text-2xs text-[var(--text-muted)] mt-0.5">{act.detail}</p>
                      {act.impact && <p className="text-2xs text-positive mt-0.5 font-medium">{act.impact}</p>}
                    </div>
                    <span className="text-2xs text-[var(--text-muted)] shrink-0 tabular-nums">{act.timestamp.slice(5)}</span>
                  </div>
                ))}
              </div>
              {isManual && (
                <p className="text-2xs text-[var(--text-muted)] italic">手動モードでは上記アクションは参考表示です。入札・KWはご自身の設定が優先されます。</p>
              )}
            </section>
          )}

          {/* Keywords */}
          {showKeywords && (
            <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
              <SectionHeader icon={<Tag size={15} />} title={tl.campaignDetail.keywords} note={tl.campaignDetail.keywordsNote} count={keywords.length} />

              {/* Add row */}
              <div className={cn('grid gap-2', isManual ? 'grid-cols-[1fr_100px_80px_auto]' : 'grid-cols-[1fr_110px_auto]')}>
                <input value={kwInput} onChange={(e) => setKwInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
                  placeholder={tl.campaignDetail.addKeyword}
                  className={cn(inputCls, kwInput.trim() && kwStatus !== 'ok' && 'border-warning/60')} />
                <select value={kwMatchType} onChange={(e) => setKwMatchType(e.target.value as 'broad' | 'phrase' | 'exact')} className={inputCls}>
                  <option value="broad">{tl.campaignDetail.matchBroad}</option>
                  <option value="phrase">{tl.campaignDetail.matchPhrase}</option>
                  <option value="exact">{tl.campaignDetail.matchExact}</option>
                </select>
                {isManual && (
                  <input type="number" value={kwBid} onChange={(e) => setKwBid(e.target.value)}
                    placeholder="CPC ¥" min={1} className={inputCls} />
                )}
                <button onClick={addKeyword} disabled={!kwInput.trim()}
                  className="h-9 px-3 rounded-lg bg-[var(--surface-3)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all disabled:opacity-40 flex items-center gap-1.5 text-sm">
                  <Plus size={14} />{tl.campaignDetail.add}
                </button>
              </div>

              {/* Table */}
              {keywords.length > 0 ? (
                <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                        <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">キーワード</th>
                        <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium w-24">{tl.campaignDetail.matchType}</th>
                        <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium w-20">{tl.campaignDetail.bidCpc}</th>
                        <th className="text-right px-3 py-2 text-[var(--text-muted)] font-medium w-24">IMP (7d)</th>
                        <th className="text-right px-3 py-2 text-[var(--text-muted)] font-medium w-20">CTR</th>
                        <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium w-16">NG</th>
                        <th className="w-8 px-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)]">
                      {keywords.map((kw, idx) => (
                        <tr key={idx} className={cn('transition-colors', kw.ngStatus === 'blocked' && 'opacity-50')}>
                          <td className="px-3 py-2 text-[var(--text-primary)] font-medium">{kw.text}</td>
                          <td className="px-3 py-2">
                            <span className="text-2xs px-1.5 py-0.5 rounded bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                              {matchLabels[kw.matchType]}
                            </span>
                          </td>
                          <td className="px-3 py-2 tabular-nums text-[var(--text-secondary)]">
                            {isManual
                              ? (kw.bid != null ? `¥${kw.bid}` : <span className="text-[var(--text-muted)]">{tl.campaignDetail.bidCpcAuto}</span>)
                              : <AutoBadge label="自動" />
                            }
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)]">{formatNumber(kw.impressions7d)}</td>
                          <td className="px-3 py-2 text-right tabular-nums text-[var(--text-secondary)]">{kw.ctr7d.toFixed(1)}%</td>
                          <td className="px-3 py-2">
                            <span className={cn('text-2xs px-1.5 py-0.5 rounded border font-medium', ngColor[kw.ngStatus])}>
                              {ngLabel[kw.ngStatus]}
                            </span>
                          </td>
                          <td className="px-2 py-2">
                            <button onClick={() => removeKeyword(idx)} className="text-[var(--text-muted)] hover:text-negative transition-colors">
                              <X size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">{tl.common.noData}</p>
              )}
              <button className="self-start h-8 px-3 rounded-lg text-xs font-medium bg-[var(--surface-3)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-all flex items-center gap-1.5">
                <Upload size={12} />{tl.campaignDetail.csvUpload}
              </button>
            </section>
          )}

          {/* Item Bids — manual: fully editable; auto: read-only AI-managed view */}
          {isDirectRPP && (
            <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
              <SectionHeader icon={<Package size={15} />} title={tl.campaignDetail.itemBids} note={tl.campaignDetail.itemBidsNote} count={itemBids.length} />

              {isManual ? (
                <>
                  <div className="grid grid-cols-[100px_1fr_80px_auto] gap-2">
                    <input value={newItemId} onChange={(e) => setNewItemId(e.target.value)} placeholder={tl.campaignDetail.itemId} className={inputCls} />
                    <input value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder={tl.campaignDetail.itemName} className={inputCls} />
                    <input type="number" value={newItemCpc} onChange={(e) => setNewItemCpc(e.target.value)} placeholder="CPC ¥" min={1} className={inputCls} />
                    <button onClick={addItemBid} disabled={!newItemId.trim() || !newItemName.trim() || !newItemCpc}
                      className="h-9 px-3 rounded-lg bg-[var(--surface-3)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all disabled:opacity-40 flex items-center gap-1.5 text-sm">
                      <Plus size={14} />{tl.campaignDetail.add}
                    </button>
                  </div>
                  {itemBids.length > 0 ? (
                    <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemId}</th>
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemName}</th>
                            <th className="text-right px-3 py-2 text-[var(--text-muted)] font-medium w-20">{tl.campaignDetail.bidCpc}</th>
                            <th className="w-8 px-2" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {itemBids.map((ib) => (
                            <tr key={ib.itemId}>
                              <td className="px-3 py-2 font-mono text-[var(--text-secondary)]">{ib.itemId}</td>
                              <td className="px-3 py-2 text-[var(--text-primary)]">{ib.itemName}</td>
                              <td className="px-3 py-2 text-right tabular-nums text-[var(--text-primary)] font-medium">¥{ib.cpc}</td>
                              <td className="px-2 py-2">
                                <button onClick={() => removeItemBid(ib.itemId)} className="text-[var(--text-muted)] hover:text-negative transition-colors"><X size={12} /></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-xs text-[var(--text-muted)]">{tl.common.noData}</p>}
                  <button className="self-start h-8 px-3 rounded-lg text-xs font-medium bg-[var(--surface-3)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-all flex items-center gap-1.5">
                    <Upload size={12} />{tl.campaignDetail.csvUpload}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 p-3 bg-info/8 border border-info/20 rounded-xl">
                    <Zap size={12} className="text-info shrink-0" />
                    <p className="text-2xs text-[var(--text-muted)]">Item Recommendation (Bid Management Service) がGSPスコアに基づいてアイテムを自動選定・入札中。手動上書きはCustomモードで行えます。</p>
                  </div>
                  {itemBids.length > 0 && (
                    <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemId}</th>
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemName}</th>
                            <th className="text-right px-3 py-2 text-[var(--text-muted)] font-medium w-24">AI入札</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {itemBids.map((ib) => (
                            <tr key={ib.itemId}>
                              <td className="px-3 py-2 font-mono text-[var(--text-secondary)]">{ib.itemId}</td>
                              <td className="px-3 py-2 text-[var(--text-primary)]">{ib.itemName}</td>
                              <td className="px-3 py-2 text-right"><AutoBadge label={`¥${ib.cpc}`} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Exclude Items — manual: editable; auto: read-only */}
          {isDirectRPP && (
            <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
              <SectionHeader icon={<Ban size={15} />} title={tl.campaignDetail.excludeItems} note={tl.campaignDetail.excludeItemsNote} count={excludeItems.length} />

              {isManual ? (
                <>
                  <div className="grid grid-cols-[100px_1fr_120px_auto] gap-2">
                    <input value={newExcId} onChange={(e) => setNewExcId(e.target.value)} placeholder={tl.campaignDetail.itemId} className={inputCls} />
                    <input value={newExcName} onChange={(e) => setNewExcName(e.target.value)} placeholder={tl.campaignDetail.itemName} className={inputCls} />
                    <input value={newExcReason} onChange={(e) => setNewExcReason(e.target.value)} placeholder={tl.campaignDetail.excludeReason} className={inputCls} />
                    <button onClick={addExcludeItem} disabled={!newExcId.trim() || !newExcName.trim()}
                      className="h-9 px-3 rounded-lg bg-[var(--surface-3)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-all disabled:opacity-40 flex items-center gap-1.5 text-sm">
                      <Plus size={14} />{tl.campaignDetail.add}
                    </button>
                  </div>
                  {excludeItems.length > 0 ? (
                    <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemId}</th>
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemName}</th>
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.excludeReason}</th>
                            <th className="w-8 px-2" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {excludeItems.map((ei) => (
                            <tr key={ei.itemId}>
                              <td className="px-3 py-2 font-mono text-[var(--text-secondary)]">{ei.itemId}</td>
                              <td className="px-3 py-2 text-[var(--text-primary)]">{ei.itemName}</td>
                              <td className="px-3 py-2 text-[var(--text-secondary)]">{ei.reason}</td>
                              <td className="px-2 py-2">
                                <button onClick={() => removeExcludeItem(ei.itemId)} className="text-[var(--text-muted)] hover:text-negative transition-colors"><X size={12} /></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-xs text-[var(--text-muted)]">{tl.common.noData}</p>}
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 p-3 bg-info/8 border border-info/20 rounded-xl">
                    <Zap size={12} className="text-info shrink-0" />
                    <p className="text-2xs text-[var(--text-muted)]">NG Management Serviceが自動で不適切アイテムをブロック中。手動除外はCustomモードで追加できます。</p>
                  </div>
                  {excludeItems.length > 0 && (
                    <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemId}</th>
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">{tl.campaignDetail.itemName}</th>
                            <th className="text-left px-3 py-2 text-[var(--text-muted)] font-medium">除外元</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {excludeItems.map((ei) => (
                            <tr key={ei.itemId}>
                              <td className="px-3 py-2 font-mono text-[var(--text-secondary)]">{ei.itemId}</td>
                              <td className="px-3 py-2 text-[var(--text-primary)]">{ei.itemName}</td>
                              <td className="px-3 py-2"><AutoBadge label="NG自動" /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {/* Bid Multipliers — available in both modes */}
          {(bidMultipliers.length > 0 || isManual) && (
            <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
              <SectionHeader icon={<Sliders size={15} />} title={tl.campaignDetail.bidMultipliers} note={tl.campaignDetail.bidMultipliersNote} />
              <div className="flex flex-col gap-2">
                {bidMultipliers.map((bm) => (
                  <div key={bm.id} className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border transition-all',
                    bm.active ? 'bg-[var(--surface-3)] border-[var(--border-default)]' : 'bg-[var(--surface-2)] border-[var(--border-subtle)] opacity-60'
                  )}>
                    <span className={cn('text-2xs px-1.5 py-0.5 rounded border font-medium',
                      bm.category === 'device' ? 'bg-info/10 text-info border-info/30' :
                      bm.category === 'time' ? 'bg-warning/10 text-warning border-warning/30' :
                      'bg-[var(--surface-3)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                    )}>
                      {bm.category === 'device' ? tl.campaignDetail.multiplierDevice :
                       bm.category === 'time' ? tl.campaignDetail.multiplierTime : tl.campaignDetail.multiplierEvent}
                    </span>
                    <span className="flex-1 text-xs text-[var(--text-primary)]">{bm.label}</span>
                    {isManual ? (
                      <input type="number" value={bm.multiplier} step={0.05} min={0.1} max={5}
                        onChange={(e) => updateMultiplierValue(bm.id, Number(e.target.value))}
                        className="w-20 bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-lg px-2 py-1 text-xs text-center text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors" />
                    ) : (
                      <span className={cn('text-xs tabular-nums font-medium', bm.active ? 'text-info' : 'text-[var(--text-muted)]')}>
                        ×{bm.multiplier.toFixed(2)}
                      </span>
                    )}
                    <Switch.Root checked={bm.active} onCheckedChange={() => isManual && toggleMultiplier(bm.id)}
                      disabled={!isManual}
                      className={cn('w-8 h-4 rounded-full transition-colors relative focus:outline-none',
                        bm.active ? 'bg-[var(--brand)]' : 'bg-[var(--surface-hover)] border border-[var(--border-default)]',
                        !isManual && 'cursor-not-allowed opacity-70')}>
                      <Switch.Thumb className="block w-3 h-3 bg-white rounded-full shadow-sm transition-transform data-[state=checked]:translate-x-4 translate-x-0.5" />
                    </Switch.Root>
                  </div>
                ))}
                {!isManual && (
                  <p className="text-2xs text-[var(--text-muted)] italic mt-1">Autoモードでは調整値の変更はできません。Customモードに切り替えると編集できます。</p>
                )}
              </div>
            </section>
          )}

          {/* Segmentation */}
          <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
            <SectionHeader icon={<Users size={15} />} title={tl.campaignDetail.segmentation} note={tl.campaignDetail.segmentationNote} />
            <div className="flex flex-col gap-2">
              {audienceData.map((aud) => {
                const selected = audienceIds.includes(aud.id)
                return (
                  <button key={aud.id} onClick={() => isManual && toggleAudience(aud.id)}
                    disabled={!isManual}
                    className={cn(
                      'w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-all',
                      selected ? 'border-[var(--brand)] bg-[var(--brand)]/8' : 'border-[var(--border-subtle)] bg-[var(--surface-3)]',
                      isManual ? 'hover:border-[var(--border-default)] cursor-pointer' : 'cursor-default opacity-80',
                    )}>
                    <div className={cn('w-4 h-4 rounded border-2 flex items-center justify-center shrink-0',
                      selected ? 'border-[var(--brand)] bg-[var(--brand)]' : 'border-[var(--border-default)]')}>
                      {selected && <Check size={9} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-[var(--text-primary)] truncate">{aud.name}</span>
                        {!isManual && selected && <AutoBadge label="適用中" />}
                      </div>
                      <p className="text-2xs text-[var(--text-muted)] truncate">{aud.description}</p>
                    </div>
                    <span className="text-2xs text-[var(--text-muted)] tabular-nums shrink-0">
                      {aud.size >= 1_000_000 ? `${(aud.size / 1_000_000).toFixed(1)}M` : `${Math.round(aud.size / 1000)}k`}
                    </span>
                  </button>
                )
              })}
              {!isManual && (
                <p className="text-2xs text-[var(--text-muted)] italic mt-1">Autoモードでは楽天1PDとAIルックアライクが自動適用されます。セグメント変更はCustomモードで行えます。</p>
              )}
            </div>
          </section>

          {/* Schedule */}
          <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
            <SectionHeader icon={<Clock size={15} />} title={tl.campaignDetail.schedule} note={tl.campaignDetail.scheduleNote} />
            <div className="flex gap-2">
              {(['allday', 'custom'] as const).map((opt) => (
                <button key={opt} onClick={() => isManual && setScheduleMode(opt)}
                  disabled={!isManual}
                  className={cn('flex-1 h-9 rounded-lg text-xs font-medium border transition-all',
                    scheduleMode === opt
                      ? 'bg-[var(--brand)] text-white border-transparent'
                      : 'bg-[var(--surface-3)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
                    !isManual && 'opacity-70 cursor-not-allowed')}>
                  {opt === 'allday' ? tl.campaignDetail.scheduleAllDay : tl.campaignDetail.scheduleCustom}
                </button>
              ))}
            </div>
            {scheduleMode === 'custom' && (
              <div className="overflow-x-auto">
                <table className="text-2xs w-full">
                  <thead>
                    <tr>
                      <th className="text-[var(--text-muted)] font-medium pr-2 text-right w-8">時</th>
                      {DAYS.map(d => <th key={d} className="text-[var(--text-muted)] font-medium px-1 text-center">{d}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {HOURS.map(h => (
                      <tr key={h}>
                        <td className="text-[var(--text-muted)] pr-2 text-right tabular-nums">{h}</td>
                        {DAYS.map(d => (
                          <td key={d} className="px-1 py-0.5">
                            <div className={cn('w-7 h-5 rounded cursor-pointer transition-colors',
                              isManual ? 'bg-[var(--brand)]/30 hover:bg-[var(--brand)]/60' : 'bg-[var(--brand)]/30 cursor-not-allowed'
                            )} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {!isManual && (
              <p className="text-2xs text-[var(--text-muted)] italic">Autoモードでは24時間・全曜日配信です。Event & Schedule Serviceが配信時間帯を自動最適化します。</p>
            )}
          </section>

        </div>{/* end left column */}

        {/* ── RIGHT COLUMN ────────────────────────────────────── */}
        <div className="flex flex-col gap-6">

          {/* Campaign Settings */}
          <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.campaignDetail.settings}</h2>

            <FieldRow label={tl.campaignDetail.dailyBudget}>
              <input type="number" value={dailyBudget} onChange={(e) => setDailyBudget(e.target.value)} className={inputCls} />
            </FieldRow>
            <FieldRow label={tl.campaignDetail.totalBudget}>
              <input type="number" value={totalBudget} onChange={(e) => setTotalBudget(e.target.value)} className={inputCls} />
            </FieldRow>

            {/* Budget pacing bar */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-2xs text-[var(--text-muted)]">
                <span>消化率</span>
                <span className={cn(budgetPct >= 0.9 ? 'text-warning font-medium' : '')}>{(budgetPct * 100).toFixed(0)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                <div className={cn('h-full rounded-full transition-all', budgetPct >= 0.9 ? 'bg-warning' : 'bg-[var(--brand)]')}
                  style={{ width: `${Math.min(budgetPct * 100, 100)}%` }} />
              </div>
            </div>

            <FieldRow label={tl.campaignDetail.bidStrategy}>
              {isManual ? (
                <select value={bidStrategy} onChange={(e) => setBidStrategy(e.target.value)} className={inputCls}>
                  <option>Fixed CPC</option>
                  <option>Target ROAS 2.0x</option>
                  <option>Target ROAS 3.5x</option>
                  <option>Target ROAS 5.0x</option>
                  <option>Target CPA</option>
                  <option>Enhanced CPC</option>
                  <option>Max Reach</option>
                  <option>Target CPM</option>
                </select>
              ) : (
                <div className="flex items-center gap-2">
                  <input value={bidStrategy} disabled className={cn(inputCls, 'opacity-60 cursor-not-allowed')} />
                  <AutoBadge label="AI" />
                </div>
              )}
            </FieldRow>

            <div className="grid grid-cols-2 gap-3">
              <FieldRow label={tl.campaignDetail.startDate}>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputCls} />
              </FieldRow>
              <FieldRow label={tl.campaignDetail.endDate}>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} min={startDate} className={inputCls} />
              </FieldRow>
            </div>

            <FieldRow label={tl.campaignDetail.mode}>
              <select value={mode} onChange={(e) => setMode(e.target.value as 'auto' | 'semi' | 'manual')} className={inputCls}>
                <option value="auto">{tl.campaigns.modeAuto}</option>
                <option value="semi">Semi-Auto</option>
                <option value="manual">Manual</option>
              </select>
            </FieldRow>

            <FieldRow label={tl.campaignDetail.channel}>
              <input value={campaign.channel} disabled className={cn(inputCls, 'opacity-50 cursor-not-allowed')} />
            </FieldRow>
          </section>

          {/* Extensions */}
          <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.campaignDetail.extensions}</h2>
            {campaign.productGroup === 'direct' && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-primary)]">Google Shopping</p>
                  <p className="text-xs text-[var(--text-muted)]">{tl.campaignDetail.googleShopping}</p>
                </div>
                <Switch.Root checked={googleOn} onCheckedChange={setGoogleOn}
                  className={cn('w-9 h-5 rounded-full transition-colors relative focus:outline-none', googleOn ? 'bg-[var(--brand)]' : 'bg-[var(--surface-3)] border border-[var(--border-default)]')}>
                  <Switch.Thumb className="block w-4 h-4 bg-white rounded-full shadow-sm transition-transform data-[state=checked]:translate-x-4 translate-x-0.5" />
                </Switch.Root>
              </div>
            )}
            {campaign.productGroup === 'awareness' && (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[var(--text-primary)]">Meta / Criteo</p>
                  <p className="text-xs text-[var(--text-muted)]">{tl.campaignDetail.metaRetargeting}</p>
                </div>
                <Switch.Root checked={metaOn} onCheckedChange={setMetaOn}
                  className={cn('w-9 h-5 rounded-full transition-colors relative focus:outline-none', metaOn ? 'bg-[var(--brand)]' : 'bg-[var(--surface-3)] border border-[var(--border-default)]')}>
                  <Switch.Thumb className="block w-4 h-4 bg-white rounded-full shadow-sm transition-transform data-[state=checked]:translate-x-4 translate-x-0.5" />
                </Switch.Root>
              </div>
            )}
            {campaign.productGroup === 'event' && (
              <p className="text-xs text-[var(--text-muted)]">CPD固定枠は楽天市場内プレミアム在庫のみへの配信です。外部メディア拡張はご利用いただけません。</p>
            )}
          </section>

          {/* Applied audiences (sidebar read-only) */}
          <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.campaignDetail.audiences}</h2>
            <div className="flex flex-col gap-2">
              {audienceData.filter(a => audienceIds.includes(a.id)).map((aud) => (
                <div key={aud.id} className="flex items-center justify-between py-2 border-b border-[var(--border-subtle)] last:border-0">
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--text-primary)] truncate">{aud.name}</p>
                    <p className="text-2xs text-[var(--text-muted)]">{aud.source}</p>
                  </div>
                  <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0 ml-2">
                    {aud.size >= 1_000_000 ? `${(aud.size / 1_000_000).toFixed(1)}M` : `${Math.round(aud.size / 1000)}k`}
                  </span>
                </div>
              ))}
              {audienceIds.length === 0 && (
                <p className="text-xs text-[var(--text-muted)]">{tl.common.noData}</p>
              )}
            </div>
          </section>

        </div>{/* end right column */}
      </div>
    </div>
  )
}
