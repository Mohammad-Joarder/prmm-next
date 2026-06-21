'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Users, AlertTriangle, RefreshCw, TrendingUp, Zap,
  Sparkles, MessageSquare, Eye,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { merchants, eccActions } from '@/lib/data'
import { t } from '@/lib/i18n'
import { cn, formatCurrency, merchantStatusConfig } from '@/lib/utils'
import type { EccAction, Merchant } from '@/lib/types'

const actionBorderColor: Record<EccAction['type'], string> = {
  upsell: 'border-l-positive',
  attention: 'border-l-negative',
  roas_drop: 'border-l-warning',
  renewal: 'border-l-[var(--brand)]',
  extension_opportunity: 'border-l-info',
}

const actionBadgeColor: Record<EccAction['type'], string> = {
  upsell: 'bg-positive/10 text-positive border-positive/30',
  attention: 'bg-negative/10 text-negative border-negative/30',
  roas_drop: 'bg-warning/10 text-warning border-warning/30',
  renewal: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30',
  extension_opportunity: 'bg-info/10 text-info border-info/30',
}

function StatCard({
  label, value, sub, icon, highlight,
}: {
  label: string
  value: string
  sub?: string
  icon: React.ReactNode
  highlight?: 'red' | 'amber'
}) {
  return (
    <div className={cn(
      'bg-[var(--surface-2)] rounded-xl border p-5 flex flex-col gap-2',
      highlight === 'red' ? 'border-negative/40' : highlight === 'amber' ? 'border-warning/40' : 'border-[var(--border-subtle)]'
    )}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--text-muted)]">{label}</span>
        <span className={cn('text-[var(--text-muted)]', highlight === 'red' && 'text-negative', highlight === 'amber' && 'text-warning')}>
          {icon}
        </span>
      </div>
      <p className={cn(
        'text-2xl font-display font-semibold',
        highlight === 'red' ? 'text-negative' : highlight === 'amber' ? 'text-warning' : 'text-[var(--text-primary)]'
      )}>
        {value}
      </p>
      {sub && <p className="text-xs text-[var(--text-muted)]">{sub}</p>}
    </div>
  )
}

function MerchantAvatar({ name }: { name: string }) {
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <span className="w-8 h-8 rounded-full bg-[var(--brand)]/20 text-[var(--brand)] text-xs font-semibold flex items-center justify-center shrink-0">
      {initials}
    </span>
  )
}

function ActionCard({ action, onDelegate }: { action: EccAction; onDelegate: (m: Merchant) => void }) {
  const router = useRouter()
  const { delegateTo, showToast, language } = useAppStore()
  const tl = t(language)

  const merchant = Object.values(merchants).find((m) => m.id === action.merchantId)

  function handlePrimary() {
    if ((action.type === 'attention' || action.type === 'roas_drop') && merchant) {
      delegateTo(merchant)
      router.push('/merchant/dashboard')
    } else if (action.type === 'renewal' && merchant) {
      showToast(`${merchant.nameJa} — ${tl.ecc.sendRenewal}`, 'success')
    } else {
      showToast(tl.ecc.applyRecommendation, 'success')
    }
  }

  function handleMessage() {
    showToast(`${action.merchantName} — ${tl.ecc.sendMessage}`, 'info')
  }

  const primaryLabel =
    action.type === 'attention' || action.type === 'roas_drop'
      ? tl.ecc.viewAccount
      : action.type === 'renewal'
      ? tl.ecc.sendRenewal
      : tl.ecc.applyRecommendation

  return (
    <div className={cn(
      'bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] border-l-4 p-4 flex flex-col gap-3',
      actionBorderColor[action.type]
    )}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', actionBadgeColor[action.type])}>
            {tl.ecc.actionTypes[action.type]}
          </span>
          <span className="text-xs text-[var(--text-muted)] font-medium">{action.merchantName}</span>
          <span className="text-xs text-[var(--text-muted)]">{tl.ecc.priority} #{action.priority}</span>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">{action.title}</p>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{action.aiRationale}</p>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs text-positive font-medium">{action.impact}</span>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrimary}
            className="h-7 px-3 rounded-lg text-xs font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all"
          >
            {primaryLabel}
          </button>
          <button
            onClick={handleMessage}
            className="h-7 px-3 rounded-lg text-xs font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] transition-all"
          >
            {tl.ecc.sendMessage}
          </button>
          <button
            className="h-7 px-2.5 rounded-lg text-xs text-[var(--text-muted)] hover:bg-[var(--surface-3)] transition-all"
            onClick={() => showToast(tl.ecc.dismiss, 'info')}
          >
            {tl.ecc.dismiss}
          </button>
        </div>
      </div>
    </div>
  )
}

const topMerchants = Object.values(merchants)
  .sort((a, b) => b.spend7d - a.spend7d)
  .slice(0, 4)

export default function EccPortfolioPage() {
  const router = useRouter()
  const { delegateTo, showToast, language } = useAppStore()
  const tl = t(language)

  function handleDelegate(merchant: Merchant) {
    delegateTo(merchant)
    router.push('/merchant/dashboard')
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.ecc.portfolioTitle}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.ecc.portfolioSub}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push('/ecc/bulk')}
            className="h-9 px-4 rounded-lg text-sm font-medium bg-transparent text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)] transition-all"
          >
            {tl.ecc.bulkAction}
          </button>
          <button
            onClick={() => showToast(tl.ecc.generateReport, 'success')}
            className="h-9 px-4 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all"
          >
            {tl.ecc.generateReport}
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatCard label={tl.ecc.totalMerchants} value="45" sub={tl.roles.merchant} icon={<Users size={14} />} />
        <StatCard label={tl.ecc.needAttention} value="2" sub={tl.ecc.priority} icon={<AlertTriangle size={14} />} highlight="red" />
        <StatCard label={tl.ecc.renewalDue} value="1" sub="30d" icon={<RefreshCw size={14} />} highlight="amber" />
        <StatCard label={tl.ecc.portfolioSpend} value={formatCurrency(3840000, true)} sub="+8.2%" icon={<TrendingUp size={14} />} />
        <StatCard label={tl.ecc.avgRoas} value="3.1x" sub={tl.ecc.portfolioTitle} icon={<Zap size={14} />} />
      </div>

      {/* AI actions panel */}
      <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.ecc.aiActionList}</h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-lg border bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30">
            <Sparkles size={10} />
            AI
          </span>
          <span className="ml-auto text-xs text-[var(--text-muted)]">{eccActions.length}</span>
        </div>
        <div className="flex flex-col gap-3">
          {eccActions.map((action) => (
            <ActionCard key={action.id} action={action} onDelegate={handleDelegate} />
          ))}
        </div>
      </section>

      {/* Top merchants table */}
      <section className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.ecc.topMerchants}</h2>
          <Link href="/ecc/merchants" className="text-xs text-[var(--brand)] hover:underline">
            {tl.ecc.allMerchantsTitle} 45 →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {[tl.roles.merchant, tl.ecc.portfolioSpend, tl.kpi.roas, tl.campaigns.status, ''].map((h) => (
                  <th key={h} className="text-left text-xs text-[var(--text-muted)] font-medium pb-2.5 pr-4 last:pr-0 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {topMerchants.map((m) => {
                const sc = merchantStatusConfig[m.status]
                return (
                  <tr key={m.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                    <td className="py-3 pr-4">
                      <button onClick={() => handleDelegate(m)} className="flex items-center gap-2.5 group">
                        <MerchantAvatar name={m.name} />
                        <div className="text-left">
                          <p className="text-sm text-[var(--text-primary)] group-hover:text-[var(--brand)] transition-colors font-medium">{m.nameJa}</p>
                          <p className="text-xs text-[var(--text-muted)]">{m.id}</p>
                        </div>
                      </button>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-sm text-[var(--text-primary)] font-medium">{formatCurrency(m.spend7d, true)}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-sm text-[var(--text-primary)]">{m.roas7d.toFixed(1)}x</span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={cn(
                        'text-xs font-medium px-2 py-0.5 rounded-lg border',
                        sc.bg, sc.color,
                        m.status === 'healthy' ? 'border-positive/30' :
                        m.status === 'attention' ? 'border-negative/30' :
                        m.status === 'renewal' ? 'border-warning/30' : 'border-info/30'
                      )}>
                        {sc.label}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleDelegate(m)}
                          className="h-7 px-2.5 rounded-lg text-xs font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] hover:text-[var(--text-primary)] transition-all flex items-center gap-1"
                        >
                          <Eye size={12} />
                          {tl.ecc.viewAccount}
                        </button>
                        <button
                          onClick={() => showToast(`${m.nameJa} — ${tl.ecc.sendMessage}`, 'info')}
                          className="h-7 px-2 rounded-lg text-xs text-[var(--text-muted)] border border-[var(--border-default)] hover:bg-[var(--surface-3)] transition-all"
                        >
                          <MessageSquare size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
