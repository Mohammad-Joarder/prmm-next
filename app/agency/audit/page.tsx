'use client'

import { Download } from 'lucide-react'
import { auditLog } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'

const apiAuditEntries = auditLog.filter(e => e.actorType === 'agency_api')

export default function AgencyAuditPage() {
  const { language } = useAppStore()
  const tl = t(language)

  function handleExport() {
    const headers = ['timestamp', 'actorType', 'actorId', 'action', 'target', 'detail', 'merchantId']
    const rows = apiAuditEntries.map(e =>
      [e.timestamp, e.actorType, e.actorId, e.action, e.target, e.detail, e.merchantId ?? ''].join(',')
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'agency-api-audit.csv'; a.click(); URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.agency.auditTitle}</h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1">agency_api — {apiAuditEntries.length}</p>
          </div>
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 bg-[var(--surface-3)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 rounded-xl text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            {tl.common.export}
          </button>
        </div>
      </div>

      {/* Audit Table */}
      <div className="p-8">
        <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-xl overflow-hidden shadow-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[var(--surface-3)] border-b border-[var(--border-subtle)]">
                {[tl.admin.created, 'Actor', 'Actor ID', tl.admin.action, tl.admin.pattern, tl.admin.ngSub].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-[var(--text-muted)] font-medium text-xs uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apiAuditEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-[var(--text-muted)]">{tl.common.noData}</td>
                </tr>
              ) : (
                apiAuditEntries.map((entry, idx) => (
                  <tr key={entry.id} className={`border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--surface-hover)] transition-colors ${idx % 2 === 0 ? 'bg-[var(--surface-1)]' : 'bg-[var(--surface-2)]'}`}>
                    <td className="px-5 py-3 font-mono text-[var(--text-muted)] text-xs whitespace-nowrap">{entry.timestamp}</td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-mono bg-info/10 text-info border border-info/30">{entry.actorType}</span>
                    </td>
                    <td className="px-5 py-3 font-mono text-[var(--text-secondary)] text-xs">{entry.actorId}</td>
                    <td className="px-5 py-3 text-[var(--text-primary)]">{entry.action}</td>
                    <td className="px-5 py-3 font-mono text-[var(--text-secondary)] text-xs">{entry.target}</td>
                    <td className="px-5 py-3 text-[var(--text-muted)] text-xs max-w-xs truncate">{entry.detail}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
