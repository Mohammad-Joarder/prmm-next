'use client'

import { useState, useMemo, useCallback } from 'react'
import Link from 'next/link'
import {
  Plus, Download, Pause, Play, ChevronDown, ChevronUp,
  ChevronLeft, ChevronRight, Megaphone,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import type { Campaign, ProductGroup, CampaignStatus } from '@/lib/types'
import {
  cn, formatCurrency, formatNumber,
  groupColors, statusConfig,
} from '@/lib/utils'
import { GroupBadge, StatusBadge } from '@/components/ui/Badge'
import NewCampaignModal from '@/components/merchant/NewCampaignModal'

type SortKey = 'spend7d' | 'roas7d' | 'name' | 'dailyBudget'
type SortDir = 'asc' | 'desc'
type GroupFilter = 'all' | ProductGroup
type StatusFilter = 'all' | CampaignStatus

const PAGE_SIZE = 10

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ChevronDown size={11} className="text-[var(--text-muted)] opacity-40" />
  return dir === 'asc'
    ? <ChevronUp size={11} className="text-[var(--brand)]" />
    : <ChevronDown size={11} className="text-[var(--brand)]" />
}

function ModeBadge({ mode, tl }: { mode: 'auto' | 'semi' | 'manual'; tl: ReturnType<typeof t> }) {
  const label = mode === 'auto' ? `⚡ ${tl.campaigns.modeAuto}` : mode === 'semi' ? '⚙️ Semi-Auto' : `🎛 Manual`
  return (
    <span className={cn('inline-flex items-center gap-1 text-2xs font-medium px-1.5 py-0.5 rounded', mode === 'auto' ? 'bg-info-bg text-info' : mode === 'semi' ? 'bg-warning/10 text-warning' : 'bg-[var(--surface-3)] text-[var(--text-secondary)]')}>
      {label}
    </span>
  )
}

export default function CampaignsPage() {
  const { currentMerchant, campaigns, updateCampaign, showToast, language } = useAppStore()
  const tl = t(language)

  const [groupFilter, setGroupFilter] = useState<GroupFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sortKey, setSortKey] = useState<SortKey>('spend7d')
  const [sortDir, setSortDir] = useState<SortDir>('desc')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkOpen, setBulkOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)

  const merchantCampaigns = useMemo(
    () => campaigns.filter((c) => c.merchantId === currentMerchant.id),
    [campaigns, currentMerchant.id],
  )

  const filtered = useMemo(() => {
    return merchantCampaigns.filter((c) => {
      if (groupFilter !== 'all' && c.productGroup !== groupFilter) return false
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      return true
    })
  }, [merchantCampaigns, groupFilter, statusFilter])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      let av: number | string = 0
      let bv: number | string = 0
      if (sortKey === 'name') {
        av = a.name; bv = b.name
        return sortDir === 'asc'
          ? av.localeCompare(bv, 'ja')
          : bv.localeCompare(av, 'ja')
      }
      if (sortKey === 'roas7d') {
        av = a.roas7d ?? -1; bv = b.roas7d ?? -1
      } else {
        av = a[sortKey] as number; bv = b[sortKey] as number
      }
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number)
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const pageItems = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSort = useCallback(
    (key: SortKey) => {
      if (sortKey === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      } else {
        setSortKey(key)
        setSortDir('desc')
      }
      setPage(1)
    },
    [sortKey],
  )

  const allSelected = pageItems.length > 0 && pageItems.every((c) => selected.has(c.id))
  const toggleAll = () => {
    if (allSelected) {
      const next = new Set(selected)
      pageItems.forEach((c) => next.delete(c.id))
      setSelected(next)
    } else {
      const next = new Set(selected)
      pageItems.forEach((c) => next.add(c.id))
      setSelected(next)
    }
  }

  const toggleOne = (id: string) => {
    const next = new Set(selected)
    next.has(id) ? next.delete(id) : next.add(id)
    setSelected(next)
  }

  const handleBulkPause = () => {
    selected.forEach((id) => updateCampaign(id, { status: 'paused' }))
    showToast(`${selected.size} ${tl.campaigns.pauseSelected}`, 'success')
    setSelected(new Set())
    setBulkOpen(false)
  }

  const handleBulkResume = () => {
    selected.forEach((id) => updateCampaign(id, { status: 'live' }))
    showToast(`${selected.size} ${tl.campaigns.resumeSelected}`, 'success')
    setSelected(new Set())
    setBulkOpen(false)
  }

  const handleBulkExport = () => {
    showToast(tl.reports.export, 'info')
    setSelected(new Set())
    setBulkOpen(false)
  }

  const resetFilters = () => {
    setGroupFilter('all')
    setStatusFilter('all')
    setPage(1)
  }

  const SortTh = ({
    label, sortable, className,
  }: { label: string; sortable?: SortKey; className?: string }) => (
    <th
      className={cn(
        'px-4 py-3 text-left text-2xs font-medium text-[var(--text-muted)] uppercase tracking-wide whitespace-nowrap select-none',
        sortable && 'cursor-pointer hover:text-[var(--text-secondary)]',
        className,
      )}
      onClick={sortable ? () => handleSort(sortable) : undefined}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        {sortable && <SortIcon active={sortKey === sortable} dir={sortDir} />}
      </span>
    </th>
  )

  return (
    <div className="min-h-screen bg-[var(--surface-0)] pt-topbar">
      <div className="max-w-[1400px] mx-auto px-6 py-8 space-y-6">

        {/* Page header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              {tl.campaigns.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {merchantCampaigns.length} {tl.campaigns.name} &nbsp;·&nbsp; {currentMerchant.nameJa}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={groupFilter}
              onChange={(e) => { setGroupFilter(e.target.value as GroupFilter); setPage(1) }}
              className="bg-[var(--surface-2)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] rounded-lg px-3 py-1.5 outline-none hover:border-[var(--border-default)] transition-colors"
            >
              <option value="all">{tl.common.all}</option>
              <option value="event">① {tl.groups.event}</option>
              <option value="awareness">② {tl.groups.awareness}</option>
              <option value="direct">③ {tl.groups.direct}</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as StatusFilter); setPage(1) }}
              className="bg-[var(--surface-2)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] rounded-lg px-3 py-1.5 outline-none hover:border-[var(--border-default)] transition-colors"
            >
              <option value="all">{tl.common.all}</option>
              <option value="live">{tl.status.live}</option>
              <option value="paused">{tl.status.paused}</option>
              <option value="review">{tl.status.review}</option>
              <option value="ended">{tl.status.ended}</option>
              <option value="draft">{tl.status.draft}</option>
            </select>

            <div className="relative">
              <button
                onClick={() => setBulkOpen((v) => !v)}
                className={cn(
                  'flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg border transition-colors',
                  selected.size > 0
                    ? 'border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand)]/10'
                    : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)]',
                )}
              >
                {tl.ecc.bulkAction}
                {selected.size > 0 && (
                  <span className="bg-[var(--brand)] text-white text-2xs font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {selected.size}
                  </span>
                )}
                <ChevronDown size={13} />
              </button>

              {bulkOpen && (
                <div className="absolute right-0 top-full mt-1 w-44 bg-[var(--surface-2)] border border-[var(--border-default)] rounded-xl shadow-modal z-20 py-1 animate-fade-in">
                  <button
                    onClick={handleBulkPause}
                    disabled={selected.size === 0}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Pause size={13} />
                    {tl.campaigns.pauseSelected}
                  </button>
                  <button
                    onClick={handleBulkResume}
                    disabled={selected.size === 0}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Play size={13} />
                    {tl.campaigns.resumeSelected}
                  </button>
                  <div className="h-px bg-[var(--border-subtle)] mx-2 my-1" />
                  <button
                    onClick={handleBulkExport}
                    disabled={selected.size === 0}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <Download size={13} />
                    {tl.reports.export}
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-1.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium px-4 py-1.5 rounded-lg shadow-brand transition-colors"
            >
              <Plus size={14} />
              {tl.dashboard.newCampaign}
            </button>
          </div>
        </div>

        {/* Campaign table */}
        <div className="bg-[var(--surface-2)] rounded-xl shadow-card border border-[var(--border-subtle)] overflow-hidden">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[var(--surface-3)] flex items-center justify-center mb-5">
                <Megaphone size={24} className="text-[var(--text-muted)]" />
              </div>
              <p className="text-base font-semibold text-[var(--text-secondary)]">{tl.campaigns.noResults}</p>
              <p className="text-sm text-[var(--text-muted)] mt-1.5">
                {groupFilter !== 'all' || statusFilter !== 'all'
                  ? tl.common.filter
                  : tl.dashboard.newCampaign}
              </p>
              <div className="flex gap-2 mt-5">
                {(groupFilter !== 'all' || statusFilter !== 'all') && (
                  <button
                    onClick={resetFilters}
                    className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-colors"
                  >
                    {tl.common.filter}
                  </button>
                )}
                <button
                  onClick={() => setModalOpen(true)}
                  className="text-sm bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-4 py-1.5 rounded-lg shadow-brand transition-colors"
                >
                  {tl.dashboard.newCampaign}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)]/50">
                      <th className="pl-4 pr-2 py-3 w-8">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={toggleAll}
                          className="w-3.5 h-3.5 accent-brand rounded cursor-pointer"
                        />
                      </th>
                      <SortTh label={tl.campaigns.name} sortable="name" className="min-w-[200px]" />
                      <SortTh label={tl.campaigns.group} />
                      <SortTh label={tl.campaigns.status} />
                      <SortTh label={tl.campaigns.spend7d} sortable="spend7d" />
                      <SortTh label={tl.campaigns.dailyBudget} sortable="dailyBudget" />
                      <SortTh label={tl.campaigns.roas} sortable="roas7d" />
                      <SortTh label={tl.campaigns.mode} />
                      <th className="px-4 py-3 text-left text-2xs font-medium text-[var(--text-muted)] uppercase tracking-wide w-20">
                        {tl.campaigns.actions}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((c, i) => {
                      const isSelected = selected.has(c.id)
                      return (
                        <tr
                          key={c.id}
                          className={cn(
                            'border-b border-[var(--border-subtle)] transition-colors',
                            isSelected ? 'bg-[var(--brand)]/8' : i % 2 === 0 ? 'bg-transparent' : 'bg-[var(--surface-1)]/20',
                            'hover:bg-[var(--surface-hover)]',
                          )}
                        >
                          <td className="pl-4 pr-2 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleOne(c.id)}
                              className="w-3.5 h-3.5 accent-brand rounded cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <Link
                              href={`/merchant/campaigns/${c.id}`}
                              className="text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors font-medium"
                            >
                              {c.name}
                            </Link>
                          </td>
                          <td className="px-4 py-3">
                            <GroupBadge group={c.productGroup} size="sm" />
                          </td>
                          <td className="px-4 py-3">
                            {c.status === 'draft' ? (
                              <span className="inline-flex items-center gap-1 text-2xs font-medium px-1.5 py-0.5 rounded border bg-[var(--surface-3)] text-[var(--text-secondary)] border-[var(--border-subtle)]">
                                {tl.status.draft}
                              </span>
                            ) : (
                              <StatusBadge status={c.status} size="sm" />
                            )}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-primary)] tabular-nums font-medium">
                            {formatCurrency(c.spend7d, true)}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-secondary)] tabular-nums">
                            {formatCurrency(c.dailyBudget, true)}/日
                          </td>
                          <td className="px-4 py-3 text-[var(--text-secondary)] tabular-nums">
                            {c.roas7d != null ? `${c.roas7d.toFixed(1)}x` : (
                              <span className="text-[var(--text-muted)]">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <ModeBadge mode={c.mode} tl={tl} />
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => {
                                  const next = c.status === 'live' ? 'paused' : 'live'
                                  updateCampaign(c.id, { status: next })
                                  showToast(
                                    next === 'paused' ? tl.campaignDetail.pausedToast : tl.campaignDetail.resumedToast,
                                    'success',
                                  )
                                }}
                                title={c.status === 'live' ? tl.campaigns.pauseCampaign : tl.campaigns.resumeCampaign}
                                disabled={c.status === 'review' || c.status === 'ended'}
                                className={cn(
                                  'p-1.5 rounded transition-colors',
                                  c.status === 'review' || c.status === 'ended'
                                    ? 'text-[var(--text-muted)] opacity-30 cursor-not-allowed'
                                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)]',
                                )}
                              >
                                {c.status === 'live' ? <Pause size={12} /> : <Play size={12} />}
                              </button>
                              <Link
                                href={`/merchant/campaigns/${c.id}`}
                                className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-colors"
                                title={tl.campaigns.editCampaign}
                              >
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                </svg>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between px-5 py-3.5 border-t border-[var(--border-subtle)]">
                <span className="text-xs text-[var(--text-muted)]">
                  {sorted.length} {tl.campaigns.name} — {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, sorted.length)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={cn(
                        'w-7 h-7 text-xs rounded transition-colors',
                        p === page
                          ? 'bg-[var(--brand)] text-white font-semibold'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)]',
                      )}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-1.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 animate-slide-up z-30">
          <div className="flex items-center gap-3 bg-[var(--surface-3)] border border-[var(--border-strong)] rounded-2xl px-5 py-3 shadow-modal">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              <span className="bg-[var(--brand)] text-white text-xs font-bold px-1.5 py-0.5 rounded mr-2">
                {selected.size}
              </span>
              {tl.campaigns.selectedCount}
            </span>
            <div className="h-4 w-px bg-[var(--border-default)]" />
            <button
              onClick={handleBulkPause}
              className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-lg hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Pause size={13} />
              {tl.campaigns.pauseSelected}
            </button>
            <button
              onClick={handleBulkResume}
              className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-lg hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Play size={13} />
              {tl.campaigns.resumeSelected}
            </button>
            <button
              onClick={handleBulkExport}
              className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-lg hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Download size={13} />
              {tl.reports.export}
            </button>
            <div className="h-4 w-px bg-[var(--border-default)]" />
            <button
              onClick={() => setSelected(new Set())}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {tl.common.close}
            </button>
          </div>
        </div>
      )}

      <NewCampaignModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
