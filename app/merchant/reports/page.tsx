'use client'

import { useState } from 'react'
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import { Download, Calendar, Clock } from 'lucide-react'
import { reportData } from '@/lib/data'
import { formatCurrency, formatNumber } from '@/lib/utils'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'

const dailyData = reportData.days.map((day, i) => ({
  day,
  spend: reportData.spend[i],
  orders: reportData.orders[i],
}))

const PIE_COLORS = {
  event: '#B8860B',
  awareness: '#2E6BE6',
  direct: '#BF0000',
}

function DailyTooltip({ active, payload, label }: {
  active?: boolean
  payload?: { dataKey: string; value: number; color: string }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-xl px-3 py-2.5 shadow-modal text-xs min-w-[140px]">
      <p className="text-[var(--text-muted)] mb-2 font-medium">{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4">
          <span className="text-[var(--text-secondary)]">
            {p.dataKey === 'spend' ? 'Spend' : 'Orders'}
          </span>
          <span className="font-medium" style={{ color: p.color }}>
            {p.dataKey === 'spend' ? formatCurrency(p.value) : `${p.value}`}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function ReportsPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [range, setRange] = useState('7d')
  const [scheduling, setScheduling] = useState(false)

  const DATE_RANGES = [
    { label: tl.dashboard.last7, value: '7d' },
    { label: tl.dashboard.last14, value: '14d' },
    { label: tl.dashboard.last30, value: '30d' },
    { label: tl.reports.dateRange, value: 'custom' },
  ]

  const pieData = [
    { name: tl.groups.event, value: reportData.productGroupBreakdown.event.spend, color: PIE_COLORS.event },
    { name: tl.groups.awareness, value: reportData.productGroupBreakdown.awareness.spend, color: PIE_COLORS.awareness },
    { name: tl.groups.direct, value: reportData.productGroupBreakdown.direct.spend, color: PIE_COLORS.direct },
  ]

  const channelData = [
    { channel: 'RPP Search', spend: 213000, roas: 3.8 },
    { channel: 'TDA DSP', spend: 117000, roas: 1.8 },
    { channel: 'CPD Display', spend: 140000, roas: 2.2 },
    { channel: 'CA', spend: 62200, roas: null },
  ]
  const totalChannelSpend = channelData.reduce((s, r) => s + r.spend, 0)

  const metrics = [
    { label: tl.kpi.spend, value: formatCurrency(reportData.totals.spend), delta: '+8.4%', positive: true },
    { label: tl.kpi.roas, value: `${reportData.totals.roas.toFixed(1)}x`, delta: '+0.2x', positive: true },
    { label: tl.kpi.orders, value: reportData.totals.orders.toLocaleString('ja-JP'), delta: '+12.3%', positive: true },
    { label: tl.kpi.impressions, value: formatNumber(reportData.totals.impressions), delta: '-3.1%', positive: false },
  ]

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.reports.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{tl.reports.subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-xl p-1">
            {DATE_RANGES.map((r) => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`h-7 px-3 rounded-lg text-xs font-medium transition-all ${
                  range === r.value
                    ? 'bg-[var(--surface-3)] text-[var(--text-primary)] border border-[var(--border-default)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <button className="h-9 px-3.5 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-all inline-flex items-center gap-2">
            <Download size={14} />
            {tl.reports.export}
          </button>

          <button
            onClick={() => setScheduling(true)}
            className="h-9 px-3.5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all inline-flex items-center gap-2"
          >
            <Clock size={14} />
            {tl.reports.schedule}
          </button>
        </div>
      </div>

      {/* Metric grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-2">
            <span className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Calendar size={11} />
              {m.label}
            </span>
            <p className="text-2xl font-display font-semibold text-[var(--text-primary)]">{m.value}</p>
            <span className={`text-xs font-medium ${m.positive ? 'text-positive' : 'text-negative'}`}>
              {m.delta}
            </span>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.reports.dailyChart}</h2>
            <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-sm bg-[var(--brand)] inline-block" />
                {tl.kpi.spend}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-positive inline-block" />
                {tl.kpi.orders}
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={dailyData} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#8B90A7', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="spend" orientation="left" tickFormatter={(v) => formatCurrency(v, true)} tick={{ fill: '#8B90A7', fontSize: 10 }} axisLine={false} tickLine={false} width={56} />
              <YAxis yAxisId="orders" orientation="right" tick={{ fill: '#8B90A7', fontSize: 10 }} axisLine={false} tickLine={false} width={36} />
              <Tooltip content={<DailyTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
              <Bar yAxisId="spend" dataKey="spend" fill="#BF0000" radius={[3, 3, 0, 0]} opacity={0.85} />
              <Line yAxisId="orders" type="monotone" dataKey="orders" stroke="#22C55E" strokeWidth={2} dot={{ fill: '#22C55E', r: 3 }} activeDot={{ r: 5 }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.reports.groupBreakdown}</h2>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={52} outerRadius={78} paddingAngle={3} dataKey="value">
                {pieData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: number) => [formatCurrency(value), '']}
                contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-default)', borderRadius: 8, fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-2">
            {pieData.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="text-xs text-[var(--text-secondary)]">{entry.name}</span>
                </div>
                <span className="text-xs font-semibold text-[var(--text-primary)]">{formatCurrency(entry.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Channel breakdown */}
      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.reports.channelBreakdown}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {[tl.reports.channel, tl.reports.spend, tl.reports.pctOfTotal, tl.kpi.roas].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {channelData.map((row, idx) => (
                <tr key={row.channel} className={`border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--surface-hover)] transition-colors ${idx % 2 === 0 ? '' : 'bg-[var(--surface-1)]/30'}`}>
                  <td className="px-5 py-3.5 text-[var(--text-primary)] font-medium">{row.channel}</td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">{formatCurrency(row.spend)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 max-w-[80px] h-1.5 bg-[var(--surface-3)] rounded-full overflow-hidden">
                        <div className="h-full bg-[var(--brand)] rounded-full" style={{ width: `${Math.round((row.spend / totalChannelSpend) * 100)}%` }} />
                      </div>
                      <span className="text-[var(--text-secondary)] text-xs">{Math.round((row.spend / totalChannelSpend) * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                    {row.roas != null ? <span className="font-semibold text-[var(--text-primary)]">{row.roas.toFixed(1)}x</span> : <span className="text-[var(--text-muted)]">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Schedule modal */}
      {scheduling && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl p-6 w-full max-w-sm shadow-modal flex flex-col gap-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">{tl.reports.schedule}</h2>
            <p className="text-sm text-[var(--text-muted)]">{tl.reports.subtitle}</p>
            <div className="flex flex-col gap-2">
              <label className="text-xs text-[var(--text-muted)]">{tl.reports.dateRange}</label>
              <select className="bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)]">
                <option>Daily</option>
                <option>Weekly Monday</option>
                <option>Monthly 1st</option>
              </select>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setScheduling(false)} className="h-9 px-4 rounded-lg text-sm font-medium bg-[var(--surface-3)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
                {tl.common.cancel}
              </button>
              <button onClick={() => setScheduling(false)} className="h-9 px-4 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all">
                {tl.common.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
