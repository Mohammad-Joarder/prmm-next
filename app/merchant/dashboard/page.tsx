'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, AreaChart,
} from 'recharts'
import {
  TrendingUp, TrendingDown, Eye, ShoppingCart, MousePointerClick,
  Search, Plus, X, Download, Pencil, Sparkles, Zap, Target, Megaphone,
  BarChart2, ChevronDown,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { reportData, campaigns as allCampaigns } from '@/lib/data'
import type { ProductGroup, CampaignStatus } from '@/lib/types'
import {
  cn, formatCurrency, formatNumber, groupColors,
} from '@/lib/utils'
import { t } from '@/lib/i18n'
import { GroupBadge, StatusBadge } from '@/components/ui/Badge'
import NewCampaignModal from '@/components/merchant/NewCampaignModal'

// ── Types ────────────────────────────────────────────────────────────────────
type DateRange = '7' | '14' | '30'
type GroupFilter = 'all' | ProductGroup

// ── KPI config ───────────────────────────────────────────────────────────────
const kpiConfig = [
  { key: 'spend',      value: formatCurrency(reportData.totals.spend, true), delta:  8.4, Icon: Zap },
  { key: 'roas',       value: `${reportData.totals.roas}x`,                  delta:  3.2, Icon: TrendingUp },
  { key: 'orders',     value: reportData.totals.orders.toLocaleString(),       delta: 12.1, Icon: ShoppingCart },
  { key: 'impressions',value: formatNumber(reportData.totals.impressions),     delta:  5.7, Icon: Eye },
  { key: 'avgCpc',     value: `¥${reportData.totals.cpc}`,                    delta: -2.3, Icon: MousePointerClick },
  { key: 'searchIs',   value: '82%',                                           delta:  1.8, Icon: Search },
]

// ── Product group card config ─────────────────────────────────────────────────
const pgCards = [
  {
    group: 'event' as ProductGroup,
    Icon: Megaphone,
    subProducts: ['CPD Display', '一番街バナー', 'Ichiba Network'],
    metricA: { labelKey: 'reach' as const, value: formatNumber(580000) },
    metricB: { labelKey: 'cpm'   as const, value: '¥82' },
    activeCount: 2,
    accentVar: '--event',
  },
  {
    group: 'awareness' as ProductGroup,
    Icon: Eye,
    subProducts: ['TDA DSP', 'Meta リターゲ', 'Criteo'],
    metricA: { labelKey: 'reach' as const, value: formatNumber(310000) },
    metricB: { labelKey: 'cpm'   as const, value: '¥105' },
    activeCount: 1,
    accentVar: '--awareness',
  },
  {
    group: 'direct' as ProductGroup,
    Icon: Target,
    subProducts: ['RPP Search', 'CA', 'Google Shopping'],
    metricA: { labelKey: 'spend' as const, value: formatCurrency(reportData.productGroupBreakdown.direct.spend, true) },
    metricB: { labelKey: 'roas'  as const, value: '3.8x' },
    activeCount: 3,
    accentVar: '--direct',
  },
]

// ── Attribution rows ──────────────────────────────────────────────────────────
const attributionRows = [
  { label: '① Event → Direct コンバージョン支援', pct: 68 },
  { label: '② Awareness → Event エンゲージメント',  pct: 54 },
  { label: '③ Direct 単独ラストクリック',            pct: 40 },
  { label: '④ クロスプロダクト 全タッチ',            pct: 82 },
]

// ── Delta badge ───────────────────────────────────────────────────────────────
function DeltaBadge({ delta }: { delta: number }) {
  const positive = delta >= 0
  return (
    <span
      className="inline-flex items-center gap-0.5 text-[11px] font-semibold rounded-full px-1.5 py-0.5"
      style={{
        backgroundColor: positive ? 'var(--positive-bg)' : 'var(--negative-bg)',
        color: positive ? 'var(--positive)' : 'var(--negative)',
      }}
    >
      {positive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
      {positive ? '+' : ''}{delta}%
    </span>
  )
}

// ── Spend chart tooltip ───────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div
      className="rounded-lg p-3 text-xs shadow-xl"
      style={{
        background: 'var(--surface-3)',
        border: '1px solid var(--border-default)',
        color: 'var(--text-primary)',
        minWidth: 120,
      }}
    >
      <p className="font-semibold mb-1.5" style={{ color: 'var(--text-secondary)' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="tabular-nums">
          <span style={{ color: 'var(--text-muted)' }}>費用: </span>
          {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { currentMerchant, campaigns, language } = useAppStore()
  const tl = t(language)

  const [dateRange, setDateRange] = useState<DateRange>('7')
  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all')
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | 'all'>('all')
  const [selectedGroup, setSelectedGroup] = useState<ProductGroup | null>(null)
  const [showInsight, setShowInsight] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  const merchantCampaigns = useMemo(
    () => campaigns.filter((c) => c.merchantId === currentMerchant.id),
    [campaigns, currentMerchant.id],
  )

  const filteredCampaigns = useMemo(() => {
    return merchantCampaigns.filter((c) => {
      if (selectedGroup && c.productGroup !== selectedGroup) return false
      if (groupFilter !== 'all' && c.productGroup !== groupFilter) return false
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      return true
    })
  }, [merchantCampaigns, selectedGroup, groupFilter, statusFilter])

  const chartData = reportData.days.map((day, i) => ({
    day,
    spend: reportData.spend[i],
    orders: reportData.orders[i],
  }))

  return (
    <div className="min-h-screen pt-topbar" style={{ background: 'var(--surface-0)' }}>
      <div className="max-w-[1440px] mx-auto px-6 py-7 space-y-6">

        {/* ── Page header ────────────────────────────────────────────────────── */}
        <div className="page-header flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1
              className="font-display text-[22px] font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)', fontFamily: 'Lexend, sans-serif' }}
            >
              {tl.dashboard.title}
            </h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {tl.dashboard.subtitle}
              <span className="mx-2" style={{ color: 'var(--border-default)' }}>·</span>
              <span style={{ color: 'var(--text-muted)' }}>{currentMerchant.nameJa}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Date range select */}
            <div className="relative">
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRange)}
                className="appearance-none text-[13px] font-medium pl-3 pr-7 py-2 rounded-lg outline-none cursor-pointer transition-colors"
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="7">{tl.dashboard.last7}</option>
                <option value="14">{tl.dashboard.last14}</option>
                <option value="30">{tl.dashboard.last30}</option>
              </select>
              <ChevronDown
                size={12}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>

            {/* Group filter select */}
            <div className="relative">
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as GroupFilter)}
                className="appearance-none text-[13px] pl-3 pr-7 py-2 rounded-lg outline-none cursor-pointer transition-colors"
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value="all">{tl.dashboard.allGroups}</option>
                <option value="event">① {tl.groups.event}</option>
                <option value="awareness">② {tl.groups.awareness}</option>
                <option value="direct">③ {tl.groups.direct}</option>
              </select>
              <ChevronDown
                size={12}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--text-muted)' }}
              />
            </div>

            {/* New campaign */}
            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2 rounded-lg text-white shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
              style={{ background: 'var(--brand)' }}
            >
              <Plus size={14} />
              {tl.dashboard.newCampaign}
            </button>
          </div>
        </div>

        {/* ── KPI strip ──────────────────────────────────────────────────────── */}
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          {kpiConfig.map(({ key, value, delta, Icon }) => {
            const label = tl.kpi[key as keyof typeof tl.kpi] ?? key
            return (
              <div
                key={key}
                className="rounded-xl p-4 flex flex-col gap-2"
                style={{
                  background: 'var(--surface-2)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-[11px] uppercase tracking-wider font-semibold"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {label}
                  </span>
                  <Icon size={14} style={{ color: 'var(--text-muted)' }} />
                </div>
                <div
                  className="text-[28px] font-bold leading-none tabular-nums"
                  style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--text-primary)' }}
                >
                  {value}
                </div>
                <DeltaBadge delta={delta} />
              </div>
            )
          })}
        </div>

        {/* ── Spend chart ──────────────────────────────────────────────────────── */}
        <div
          className="rounded-xl p-5"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
              日別費用推移
            </h2>
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
              直近 {dateRange} 日間
            </span>
          </div>
          <ResponsiveContainer width="100%" height={148}>
            <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
              <defs>
                <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--brand)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `¥${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="spend"
                stroke="var(--brand)"
                strokeWidth={2}
                fill="url(#spendGrad)"
                dot={false}
                activeDot={{ r: 4, fill: 'var(--brand)', strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* ── Product group cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pgCards.map(({ group, Icon, subProducts, metricA, metricB, activeCount, accentVar }) => {
            const isSelected = selectedGroup === group
            const gc = groupColors[group]
            return (
              <button
                key={group}
                onClick={() => setSelectedGroup(isSelected ? null : group)}
                className="text-left rounded-xl p-5 cursor-pointer transition-all overflow-hidden relative"
                style={{
                  background: 'var(--surface-2)',
                  border: `1px solid ${isSelected ? `var(${accentVar})` : 'var(--border-subtle)'}`,
                  boxShadow: isSelected ? `0 0 0 1px var(${accentVar}), 0 4px 16px rgba(0,0,0,0.15)` : undefined,
                  borderTop: `3px solid var(${accentVar})`,
                }}
              >
                {/* Group badge */}
                <div className="flex items-center justify-between mb-3">
                  <GroupBadge group={group} size="md" />
                  <Icon size={15} style={{ color: `var(${accentVar})`, opacity: 0.7 }} />
                </div>

                {/* Sub products */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {subProducts.map((sp) => (
                    <span
                      key={sp}
                      className="text-[10px] px-1.5 py-0.5 rounded"
                      style={{
                        background: 'var(--surface-3)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {sp}
                    </span>
                  ))}
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <div className="text-[10px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                      {tl.kpi[metricA.labelKey]}
                    </div>
                    <div
                      className="text-[20px] font-bold tabular-nums"
                      style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--text-primary)' }}
                    >
                      {metricA.value}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] mb-0.5" style={{ color: 'var(--text-muted)' }}>
                      {tl.kpi[metricB.labelKey]}
                    </div>
                    <div
                      className="text-[20px] font-bold tabular-nums"
                      style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--text-primary)' }}
                    >
                      {metricB.value}
                    </div>
                  </div>
                </div>

                {/* Active count */}
                <div
                  className="text-[11px] font-medium"
                  style={{ color: `var(${accentVar})` }}
                >
                  {activeCount} {tl.dashboard.activeCount}
                </div>
              </button>
            )
          })}
        </div>

        {/* ── AI Insight panel ─────────────────────────────────────────────────── */}
        {showInsight && (
          <div
            className="relative rounded-xl p-4 flex items-start gap-4"
            style={{
              background: 'linear-gradient(to right, rgba(196,147,24,0.08), rgba(196,147,24,0.04))',
              border: '1px solid var(--event-border)',
            }}
          >
            {/* Left: icon + badge + title */}
            <div className="shrink-0 flex flex-col items-center gap-1.5 pt-0.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'var(--event-bg)' }}
              >
                <Sparkles size={15} style={{ color: 'var(--event)' }} />
              </div>
              <span
                className="text-[9px] font-bold uppercase tracking-wider px-1 py-0.5 rounded"
                style={{ background: 'var(--event-bg)', color: 'var(--event)' }}
              >
                AI
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <p
                className="text-[13px] font-semibold mb-1"
                style={{ color: 'var(--text-primary)' }}
              >
                {tl.dashboard.aiInsightTitle}
              </p>
              <p className="text-[13px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {tl.dashboard.aiInsightBody}
              </p>
              <div className="flex items-center gap-2 mt-3">
                <button
                  className="text-[12px] font-semibold px-3.5 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                  style={{ background: 'var(--brand)' }}
                >
                  {tl.dashboard.applyNow}
                </button>
                <button
                  onClick={() => setShowInsight(false)}
                  className="text-[12px] font-medium px-3.5 py-1.5 rounded-lg transition-colors"
                  style={{
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {tl.dashboard.dismiss}
                </button>
              </div>
            </div>

            <button
              onClick={() => setShowInsight(false)}
              className="shrink-0 p-1.5 rounded transition-colors hover:opacity-70"
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* ── Cross-product attribution panel ──────────────────────────────────── */}
        <div
          className="rounded-xl p-5"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2
                className="text-[14px] font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {tl.dashboard.attribution}
              </h2>
              <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {tl.dashboard.attributionSub}
              </p>
            </div>
            <span
              className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
              style={{ background: 'var(--positive-bg)', color: 'var(--positive)' }}
            >
              +18% ROAS リフト
            </span>
          </div>

          <div className="space-y-3">
            {attributionRows.map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-[12px] mb-1">
                  <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span className="font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    {row.pct}%
                  </span>
                </div>
                <div
                  className="h-1.5 rounded-full overflow-hidden"
                  style={{ background: 'var(--surface-3)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${row.pct}%`,
                      background: 'linear-gradient(to right, var(--direct), var(--awareness))',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Campaign table panel ──────────────────────────────────────────────── */}
        <div
          className="rounded-xl overflow-hidden"
          style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}
        >
          {/* Table header */}
          <div
            className="flex items-center justify-between px-5 py-3.5"
            style={{ borderBottom: '1px solid var(--border-subtle)' }}
          >
            <h3
              className="text-[14px] font-semibold"
              style={{ color: 'var(--text-primary)' }}
            >
              {tl.dashboard.campaignsTable}
            </h3>
            <div className="flex items-center gap-2">
              {/* Status filter */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as CampaignStatus | 'all')}
                  className="appearance-none text-[12px] pl-2.5 pr-6 py-1.5 rounded-lg outline-none cursor-pointer"
                  style={{
                    background: 'var(--surface-3)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">{tl.dashboard.statusFilter}: すべて</option>
                  <option value="live">{tl.status.live}</option>
                  <option value="paused">{tl.status.paused}</option>
                  <option value="review">{tl.status.review}</option>
                  <option value="ended">{tl.status.ended}</option>
                </select>
                <ChevronDown
                  size={10}
                  className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
              </div>

              {/* Group filter */}
              <div className="relative">
                <select
                  value={groupFilter}
                  onChange={(e) => setGroupFilter(e.target.value as GroupFilter)}
                  className="appearance-none text-[12px] pl-2.5 pr-6 py-1.5 rounded-lg outline-none cursor-pointer"
                  style={{
                    background: 'var(--surface-3)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">{tl.dashboard.allGroups}</option>
                  <option value="event">① {tl.groups.event}</option>
                  <option value="awareness">② {tl.groups.awareness}</option>
                  <option value="direct">③ {tl.groups.direct}</option>
                </select>
                <ChevronDown
                  size={10}
                  className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                />
              </div>

              {/* Export CSV */}
              <button
                className="flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-lg transition-colors"
                style={{
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <Download size={12} />
                {tl.dashboard.exportCsv}
              </button>
            </div>
          </div>

          {/* Table */}
          {filteredCampaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-3"
                style={{ background: 'var(--surface-3)' }}
              >
                <Search size={18} style={{ color: 'var(--text-muted)' }} />
              </div>
              <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                {tl.campaigns.noResults}
              </p>
              <button
                onClick={() => { setGroupFilter('all'); setStatusFilter('all'); setSelectedGroup(null) }}
                className="mt-3 text-[12px] transition-colors"
                style={{ color: 'var(--brand)' }}
              >
                フィルターをリセット
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full table-base text-[12px]">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    {[
                      tl.campaigns.name,
                      tl.campaigns.group,
                      tl.campaigns.status,
                      tl.campaigns.spend7d,
                      `${tl.kpi.roas} / ${tl.kpi.reach}`,
                      tl.campaigns.channel,
                      '',
                    ].map((h, i) => (
                      <th
                        key={i}
                        className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredCampaigns.map((c) => (
                    <tr
                      key={c.id}
                      className="transition-colors"
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLElement).style.background = 'var(--surface-hover)'
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLElement).style.background = ''
                      }}
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/merchant/campaigns/${c.id}`}
                          className="font-medium transition-colors hover:underline"
                          style={{ color: 'var(--text-primary)' }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLElement).style.color = 'var(--brand)'
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'
                          }}
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <GroupBadge group={c.productGroup} size="sm" />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} size="sm" />
                      </td>
                      <td className="px-4 py-3 tabular-nums" style={{ color: 'var(--text-primary)' }}>
                        {formatCurrency(c.spend7d, true)}
                      </td>
                      <td className="px-4 py-3 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {c.roas7d != null ? `${c.roas7d.toFixed(1)}x` : formatNumber(c.reach7d)}
                      </td>
                      <td className="px-4 py-3" style={{ color: 'var(--text-muted)' }}>
                        {c.channel}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/merchant/campaigns/${c.id}`}
                          className="inline-flex p-1.5 rounded-lg transition-colors"
                          style={{ color: 'var(--text-muted)' }}
                          onMouseEnter={(e) => {
                            const el = e.currentTarget as HTMLElement
                            el.style.color = 'var(--text-primary)'
                            el.style.background = 'var(--surface-3)'
                          }}
                          onMouseLeave={(e) => {
                            const el = e.currentTarget as HTMLElement
                            el.style.color = 'var(--text-muted)'
                            el.style.background = ''
                          }}
                        >
                          <Pencil size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* ── New Campaign Modal ───────────────────────────────────────────────── */}
      <NewCampaignModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
