'use client'

import { useState } from 'react'
import { Download } from 'lucide-react'
import { auditLog } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { AuditEntry } from '@/lib/types'

type ActorFilter = 'all' | AuditEntry['actorType']

const actorBadge: Record<AuditEntry['actorType'], string> = {
  merchant: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30',
  ecc: 'bg-info/10 text-info border-info/30',
  agency_api: 'bg-warning/10 text-warning border-warning/30',
  system: 'bg-[var(--surface-3)] text-[var(--text-muted)] border-[var(--border-subtle)]',
}

function exportCsv(entries: AuditEntry[]) {
  const header = 'timestamp,actorType,actorId,action,target,detail,merchantId'
  const rows = entries.map((e) =>
    [e.timestamp, e.actorType, e.actorId, `"${e.action}"`, e.target, `"${e.detail}"`, e.merchantId ?? ''].join(',')
  )
  const csv = [header, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `audit_log_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function EccAuditPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [actorFilter, setActorFilter] = useState<ActorFilter>('all')

  const actorLabel: Record<AuditEntry['actorType'], string> = {
    merchant: tl.roles.merchant,
    ecc: tl.roles.ecc,
    agency_api: 'Agency API',
    system: tl.admin.systemTitle,
  }

  const filterOptions: { value: ActorFilter; label: string }[] = [
    { value: 'all', label: tl.common.all },
    { value: 'merchant', label: tl.roles.merchant },
    { value: 'ecc', label: tl.roles.ecc },
    { value: 'agency_api', label: 'Agency API' },
    { value: 'system', label: tl.admin.systemTitle },
  ]

  const filtered = auditLog.filter(
    (e) => actorFilter === 'all' || e.actorType === actorFilter
  )

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.nav.auditLog}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.ecc.portfolioSub}</p>
        </div>
        <button
          onClick={() => exportCsv(filtered)}
          className="h-9 px-3.5 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)] transition-all flex items-center gap-2"
        >
          <Download size={14} />
          {tl.common.export}
        </button>
      </div>

      {/* Actor filter */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {filterOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setActorFilter(opt.value)}
            className={cn(
              'h-8 px-3 rounded-lg text-xs font-medium transition-all border',
              actorFilter === opt.value
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)]'
            )}
          >
            {opt.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-[var(--text-muted)]">{filtered.length}</span>
      </div>

      {/* Table */}
      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-[var(--border-subtle)] bg-[var(--surface-3)]/50">
              <tr>
                {[
                  tl.admin.created, tl.admin.action, 'Actor ID',
                  tl.admin.action, tl.admin.pattern, tl.admin.ngSub,
                ].map((h, i) => (
                  <th key={i} className="text-left text-xs text-[var(--text-muted)] font-medium px-4 py-2.5 whitespace-nowrap uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">{entry.timestamp}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border whitespace-nowrap', actorBadge[entry.actorType])}>
                      {actorLabel[entry.actorType]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-[var(--text-muted)]">{entry.actorId}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-[var(--text-primary)]">{entry.action}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-[var(--text-secondary)]">{entry.target}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[var(--text-secondary)] max-w-xs block">{entry.detail}</span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-[var(--text-muted)]">{tl.common.noData}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
