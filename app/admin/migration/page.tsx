'use client'

import { migrationPhases } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { MigrationPhase } from '@/lib/types'
import { ShieldCheck, ChevronRight } from 'lucide-react'

const phaseStatusBadge: Record<MigrationPhase['status'], string> = {
  complete: 'bg-positive/10 text-positive border-positive/30',
  'in-progress': 'bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30',
  planned: 'bg-[var(--surface-3)] text-[var(--text-muted)] border-[var(--border-subtle)]',
}

const phaseProgressBar: Record<MigrationPhase['status'], string> = {
  complete: 'bg-positive',
  'in-progress': 'bg-[var(--brand)]',
  planned: 'bg-[var(--surface-hover)]',
}

const phaseNumberBg: Record<MigrationPhase['status'], string> = {
  complete: 'bg-positive/20 text-positive',
  'in-progress': 'bg-[var(--brand)]/20 text-[var(--brand)]',
  planned: 'bg-[var(--surface-3)] text-[var(--text-muted)]',
}

function ProgressBar({ value, status }: { value: number; status: MigrationPhase['status'] }) {
  return (
    <div className="w-full bg-[var(--surface-3)] rounded-full h-2 overflow-hidden">
      <div className={cn('h-2 rounded-full transition-all duration-500', phaseProgressBar[status])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  )
}

function PhaseCard({ phase, tl }: { phase: MigrationPhase; tl: ReturnType<typeof t> }) {
  const statusLabel: Record<MigrationPhase['status'], string> = {
    complete: tl.admin.complete,
    'in-progress': tl.admin.inProgress,
    planned: tl.admin.planned,
  }
  const isActive = phase.status === 'in-progress'

  return (
    <div className={cn('bg-[var(--surface-2)] rounded-xl border p-5 flex flex-col gap-4', isActive ? 'border-[var(--brand)]/40 ring-1 ring-[var(--brand)]/20' : 'border-[var(--border-subtle)]')}>
      <div className="flex items-center justify-between gap-2">
        <span className={cn('w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0', phaseNumberBg[phase.status])}>
          {phase.number}
        </span>
        <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', phaseStatusBadge[phase.status])}>
          {statusLabel[phase.status]}
        </span>
      </div>

      <div>
        <p className="text-sm font-semibold text-[var(--text-primary)] mb-1">{phase.name}</p>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{phase.description}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-muted)]">{tl.admin.phase}</span>
          <span className="text-[var(--text-primary)] font-medium">{phase.progress}%</span>
        </div>
        <ProgressBar value={phase.progress} status={phase.status} />
      </div>

      <p className="text-xs text-[var(--text-muted)]">ETA: {phase.eta}</p>
    </div>
  )
}

function DualWriteFlow({ tl }: { tl: ReturnType<typeof t> }) {
  const steps = [
    { id: 'write', label: 'Write', sub: 'Campaign API' },
    { id: 'dual', label: tl.admin.dualWrite, sub: 'New + Legacy' },
    { id: 'verify', label: 'Verify', sub: 'Data consistency' },
    { id: 'cutover', label: tl.admin.writeCutover, sub: 'Legacy sunset' },
  ]

  return (
    <div className="flex items-center gap-1 overflow-x-auto py-1">
      {steps.map((step, idx) => (
        <div key={step.id} className="flex items-center gap-1 shrink-0">
          <div className="bg-[var(--surface-3)] border border-[var(--border-default)] rounded-xl px-3 py-2.5 flex flex-col items-center gap-0.5 min-w-[100px]">
            <span className="text-xs font-semibold text-[var(--text-primary)]">{step.label}</span>
            <span className="text-xs text-[var(--text-muted)] text-center">{step.sub}</span>
          </div>
          {idx < steps.length - 1 && <ChevronRight size={14} className="text-[var(--text-muted)] shrink-0" />}
        </div>
      ))}
    </div>
  )
}

export default function AdminMigrationPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const overall = migrationPhases.reduce((sum, p) => sum + p.progress, 0) / migrationPhases.length

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.admin.migrationTitle}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{tl.admin.migrationSub}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-xs text-[var(--text-muted)]">{tl.admin.phase}</span>
          <span className="text-2xl font-display font-bold text-[var(--text-primary)]">{overall.toFixed(0)}%</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {migrationPhases.map((phase) => <PhaseCard key={phase.number} phase={phase} tl={tl} />)}
      </div>

      <div className="bg-[var(--surface-2)] rounded-xl border-2 border-[var(--brand)]/40 p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <ShieldCheck size={18} className="text-[var(--brand)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.admin.revenueProtection}</h2>
          <span className="text-xs font-medium px-2 py-0.5 rounded-lg border bg-[var(--brand)]/10 text-[var(--brand)] border-[var(--brand)]/30">
            {tl.admin.dualWrite}
          </span>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          {tl.admin.migrationSub}
        </p>

        <div>
          <p className="text-xs text-[var(--text-muted)] mb-3">{tl.admin.dualWrite}</p>
          <DualWriteFlow tl={tl} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: tl.admin.migrationTitle, value: '12,840' },
            { label: tl.admin.dualWrite, value: '99.97%' },
            { label: tl.admin.complete, value: '12,836' },
          ].map((stat) => (
            <div key={stat.label} className="bg-[var(--surface-3)] rounded-xl p-3 border border-[var(--border-subtle)] flex flex-col gap-1">
              <span className="text-xs text-[var(--text-muted)]">{stat.label}</span>
              <span className="text-lg font-display font-semibold text-[var(--text-primary)]">{stat.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
