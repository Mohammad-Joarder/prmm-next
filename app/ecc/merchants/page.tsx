'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, Eye, MessageSquare } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { merchants } from '@/lib/data'
import { t } from '@/lib/i18n'
import { cn, formatCurrency, merchantStatusConfig } from '@/lib/utils'
import type { Merchant, MerchantStatus } from '@/lib/types'

function MerchantAvatar({ name }: { name: string }) {
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <span className="w-8 h-8 rounded-full bg-[var(--brand)]/20 text-[var(--brand)] text-xs font-semibold flex items-center justify-center shrink-0">
      {initials}
    </span>
  )
}

const planBadge: Record<string, string> = {
  Enterprise: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30',
  Pro: 'bg-info/10 text-info border-info/30',
  Growth: 'bg-[var(--surface-3)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
}

const baseMerchants = Object.values(merchants)

const categories = ['ファッション', 'スポーツ', '食品・グルメ', '家電', '美容・健康', 'ホビー', 'ペット用品', 'インテリア']
const planOptions = ['Growth', 'Pro', 'Enterprise'] as const
const statusOptions: MerchantStatus[] = ['healthy', 'healthy', 'healthy', 'attention', 'renewal']
const eccOptions = ['Tanaka Keiko', 'Yamamoto Ren', 'Sasaki Jun']

function syntheticMerchant(i: number): Merchant {
  return {
    id: `mch_synth${String(i).padStart(4, '0')}`,
    name: `Merchant ${String(i + 7).padStart(2, '0')} Corp`,
    nameJa: `マーチャント${String(i + 7).padStart(2, '0')}`,
    plan: planOptions[i % 3],
    ecc: eccOptions[i % 3],
    eccId: `ecc_00${(i % 3) + 1}`,
    status: statusOptions[i % 5],
    spend7d: Math.round((50000 + i * 23100) * (0.8 + (i % 5) * 0.08)),
    roas7d: parseFloat((1.5 + (i % 7) * 0.3).toFixed(1)),
    impressions7d: Math.round(200000 + i * 41000),
    orders7d: Math.round(10 + i * 4.2),
    currentCredits: Math.round(50000 + i * 18000),
    usedCredits: Math.round(30000 + i * 12000),
    category: categories[i % categories.length],
    shopRank: (['S', 'A', 'A', 'B', 'C', 'D'] as Merchant['shopRank'][])[i % 6],
    joinedAt: `202${Math.floor(i / 10)}-0${(i % 9) + 1}-01`,
    timezone: 'Asia/Tokyo',
  }
}

const allMerchants: Merchant[] = [
  ...baseMerchants,
  ...Array.from({ length: 39 }, (_, i) => syntheticMerchant(i)),
]

export default function EccMerchantsPage() {
  const router = useRouter()
  const { delegateTo, showToast, language } = useAppStore()
  const tl = t(language)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | MerchantStatus>('all')

  const statusFilterOptions: { value: 'all' | MerchantStatus; label: string }[] = [
    { value: 'all', label: tl.common.all },
    { value: 'healthy', label: merchantStatusConfig.healthy.label },
    { value: 'attention', label: tl.ecc.actionTypes.attention },
    { value: 'renewal', label: tl.ecc.actionTypes.renewal },
    { value: 'new', label: merchantStatusConfig.new?.label ?? 'New' },
  ]

  const filtered = allMerchants.filter((m) => {
    const matchSearch =
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.nameJa.includes(search) ||
      m.id.includes(search)
    const matchStatus = statusFilter === 'all' || m.status === statusFilter
    return matchSearch && matchStatus
  })

  function handleDelegate(m: Merchant) {
    delegateTo(m)
    router.push('/merchant/dashboard')
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">
            {tl.ecc.allMerchantsTitle} ({allMerchants.length})
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.ecc.portfolioSub}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tl.ecc.searchPlaceholder}
            className="w-full bg-[var(--surface-2)] border border-[var(--border-subtle)] rounded-lg h-9 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--brand)] transition-colors"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {statusFilterOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setStatusFilter(opt.value)}
              className={cn(
                'h-8 px-3 rounded-lg text-xs font-medium transition-all border',
                statusFilter === opt.value
                  ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                  : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-muted)] ml-auto">{filtered.length}</span>
      </div>

      {/* Table */}
      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-3)]/50">
              <tr>
                {[
                  tl.roles.merchant, 'Plan', 'ECC',
                  tl.ecc.portfolioSpend, tl.kpi.roas,
                  tl.billing.remaining, tl.campaigns.status, ''
                ].map((h) => (
                  <th key={h} className="text-left text-xs text-[var(--text-muted)] font-medium px-4 py-2.5 whitespace-nowrap uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((m) => {
                const sc = merchantStatusConfig[m.status]
                const creditPct = m.usedCredits / m.currentCredits
                const creditLow = creditPct > 0.9
                return (
                  <tr key={m.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <MerchantAvatar name={m.name} />
                        <div>
                          <p className="text-sm text-[var(--text-primary)] font-medium">{m.nameJa}</p>
                          <p className="text-xs text-[var(--text-muted)] font-mono">{m.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', planBadge[m.plan] ?? planBadge.Growth)}>
                        {m.plan}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[var(--text-secondary)]">{m.ecc}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-[var(--text-primary)] font-medium">{formatCurrency(m.spend7d, true)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-[var(--text-primary)]">{m.roas7d.toFixed(1)}x</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('text-sm font-medium', creditLow ? 'text-negative' : 'text-[var(--text-primary)]')}>
                        {formatCurrency(m.currentCredits, true)}
                        {creditLow && <span className="ml-1 text-xs text-negative font-medium">!</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3">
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
                    <td className="px-4 py-3">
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
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">
                    {tl.common.noData}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
