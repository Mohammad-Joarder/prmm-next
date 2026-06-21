'use client'

import { Upload, Plus, Users } from 'lucide-react'
import { audienceData } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { formatNumber } from '@/lib/utils'
import type { AudienceSegment } from '@/lib/types'

const sourceClasses: Record<AudienceSegment['source'], string> = {
  crm: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  pixel: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  first_party: 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30',
  ai_lookalike: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
  behavioral: 'bg-green-500/10 text-green-400 border-green-500/30',
}

const statusMeta: Record<AudienceSegment['status'], { classes: string; dotClasses: string }> = {
  active: { classes: 'bg-positive/10 text-positive border-positive/30', dotClasses: 'bg-positive animate-pulse-dot' },
  ready: { classes: 'bg-info/10 text-info border-info/30', dotClasses: 'bg-info' },
  building: { classes: 'bg-warning/10 text-warning border-warning/30', dotClasses: 'bg-warning' },
}

function AudienceCard({ aud }: { aud: AudienceSegment }) {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const st = statusMeta[aud.status]

  return (
    <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-4 hover:border-[var(--border-default)] transition-all hover:shadow-card">
      <div className="flex items-start justify-between gap-2">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-xs font-semibold ${sourceClasses[aud.source]}`}>
          {tl.audiences.sources[aud.source]}
        </span>
        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs font-medium ${st.classes}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${st.dotClasses}`} />
          {aud.status === 'active' ? tl.audiences.ready : aud.status}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{aud.name}</h3>
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">{aud.description}</p>
      </div>

      <div className="flex items-center gap-2 py-2.5 px-3 bg-[var(--surface-3)] rounded-lg border border-[var(--border-subtle)]">
        <Users size={13} className="text-[var(--text-muted)] shrink-0" />
        <span className="text-xs text-[var(--text-muted)]">{tl.audiences.size}</span>
        <span className="ml-auto text-sm font-display font-bold text-[var(--text-primary)]">
          {formatNumber(aud.size)}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-[var(--text-muted)]">{aud.readyStatus}</span>
        <button
          onClick={() => showToast(`${aud.name} — ${tl.audiences.applyTo}`, 'success')}
          disabled={aud.status === 'building'}
          className="h-8 px-3 rounded-lg text-xs font-medium bg-[var(--brand)]/10 text-[var(--brand)] border border-[var(--brand)]/30 hover:bg-[var(--brand)]/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {tl.audiences.applyTo}
        </button>
      </div>
    </div>
  )
}

export default function AudiencesPage() {
  const { showToast, language } = useAppStore()
  const tl = t(language)

  const summaryItems = [
    { label: tl.audiences.status, value: audienceData.filter((a) => a.status === 'active').length },
    { label: tl.audiences.ready, value: audienceData.filter((a) => a.status === 'ready').length },
    { label: tl.audiences.sources.crm, value: audienceData.filter((a) => a.source === 'crm').length },
    { label: tl.audiences.sources.ai_lookalike, value: audienceData.filter((a) => a.source === 'ai_lookalike').length },
  ]

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.audiences.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {audienceData.length} — {formatNumber(audienceData.reduce((s, a) => s + a.size, 0))}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => showToast(tl.audiences.upload, 'info')}
            className="h-9 px-3.5 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-all inline-flex items-center gap-2"
          >
            <Upload size={14} />
            {tl.audiences.upload}
          </button>

          <button
            onClick={() => showToast(tl.audiences.create, 'info')}
            className="h-9 px-3.5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all inline-flex items-center gap-2"
          >
            <Plus size={14} />
            {tl.audiences.create}
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {summaryItems.map((s) => (
          <div key={s.label} className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] px-4 py-4 flex flex-col gap-1.5">
            <span className="text-xs text-[var(--text-muted)]">{s.label}</span>
            <span className="text-2xl font-display font-bold text-[var(--text-primary)]">{s.value}</span>
          </div>
        ))}
      </div>

      {/* Card grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {audienceData.length === 0 ? (
          <div className="col-span-2 flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[var(--surface-3)] flex items-center justify-center">
              <Users size={24} className="text-[var(--text-muted)]" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-[var(--text-secondary)]">{tl.common.noData}</p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{tl.audiences.upload}</p>
            </div>
          </div>
        ) : (
          audienceData.map((aud) => <AudienceCard key={aud.id} aud={aud} />)
        )}
      </div>
    </div>
  )
}
