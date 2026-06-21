'use client'

import { useState } from 'react'
import { RefreshCw, AlertTriangle, Shield, Megaphone, BarChart2, Server } from 'lucide-react'
import { serviceStatuses } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { ServiceStatus } from '@/lib/types'

const statusDot: Record<ServiceStatus['status'], string> = {
  operational: 'bg-positive',
  degraded: 'bg-warning',
  down: 'bg-negative',
}

const statusTextColor: Record<ServiceStatus['status'], string> = {
  operational: 'text-positive',
  degraded: 'text-warning',
  down: 'text-negative',
}

const layerMeta: Record<ServiceStatus['layer'], {
  label: string
  sublabel: string
  icon: React.ElementType
  accent: string
  headerBg: string
}> = {
  foundation: {
    label: 'Shared Foundation',
    sublabel: 'AuthaaS · FaaS · API-GW · CommonDB · AI Ops',
    icon: Shield,
    accent: 'border-info/40',
    headerBg: 'bg-info/8',
  },
  cmp: {
    label: 'Campaign Management Platform (CMP-Ops)',
    sublabel: 'Campaign API · Config Engine · Budget Controller · Bid Svc · NG Svc · Downstream Sync',
    icon: Megaphone,
    accent: 'border-[var(--brand)]/40',
    headerBg: 'bg-[var(--brand)]/8',
  },
  rap: {
    label: 'Reporting & Analytics Platform (RAP)',
    sublabel: 'Report API · Dataflow Connectors · BigQuery · AI Insights · On-Demand · Scheduler',
    icon: BarChart2,
    accent: 'border-awareness/40',
    headerBg: 'bg-awareness/8',
  },
}

function ServiceCard({ svc, tl }: { svc: ServiceStatus; tl: ReturnType<typeof t> }) {
  const statusLabel: Record<ServiceStatus['status'], string> = {
    operational: tl.admin.operational,
    degraded: tl.admin.degraded,
    down: tl.admin.down,
  }
  const isDegraded = svc.status === 'degraded'
  const isDown = svc.status === 'down'

  return (
    <div className={cn(
      'bg-[var(--surface-2)] rounded-xl border p-4 flex flex-col gap-3 transition-all',
      isDegraded ? 'border-warning/50' : isDown ? 'border-negative/50' : 'border-[var(--border-subtle)]'
    )}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-[var(--text-primary)] leading-tight">{svc.name}</p>
        {(isDegraded || isDown) && <AlertTriangle size={14} className={cn('shrink-0 mt-0.5', isDegraded ? 'text-warning' : 'text-negative')} />}
      </div>

      <p className="text-2xs text-[var(--text-muted)] font-mono leading-tight">{svc.technology}</p>

      <div className="flex items-center gap-2">
        <span className={cn('w-2 h-2 rounded-full shrink-0', statusDot[svc.status], svc.status === 'operational' && 'animate-pulse')} />
        <span className={cn('text-xs font-medium', statusTextColor[svc.status])}>{statusLabel[svc.status]}</span>
      </div>

      <div className="flex items-center gap-4 text-xs text-[var(--text-muted)]">
        {svc.latency > 0 && (
          <span>{tl.admin.latency} <span className="text-[var(--text-primary)] font-medium">{svc.latency}ms</span></span>
        )}
        <span>{tl.admin.uptime} <span className="text-[var(--text-primary)] font-medium">{svc.uptime}%</span></span>
      </div>

      {svc.lastIncident && (
        <div className="bg-warning/10 rounded-lg px-2.5 py-1.5 border border-warning/30">
          <p className="text-xs text-warning font-medium mb-0.5">{tl.admin.lastIncident}</p>
          <p className="text-xs text-[var(--text-secondary)]">{svc.lastIncident}</p>
        </div>
      )}
    </div>
  )
}

function LayerSection({
  layer, services, tl,
}: {
  layer: ServiceStatus['layer']
  services: ServiceStatus[]
  tl: ReturnType<typeof t>
}) {
  const meta = layerMeta[layer]
  const Icon = meta.icon
  const operational = services.filter((s) => s.status === 'operational').length
  const degraded = services.filter((s) => s.status === 'degraded').length
  const down = services.filter((s) => s.status === 'down').length
  const worstStatus = down > 0 ? 'down' : degraded > 0 ? 'degraded' : 'operational'

  const badgeClass: Record<string, string> = {
    operational: 'bg-positive/10 text-positive border-positive/30',
    degraded: 'bg-warning/10 text-warning border-warning/30',
    down: 'bg-negative/10 text-negative border-negative/30',
  }

  return (
    <div className={cn('rounded-2xl border overflow-hidden', meta.accent)}>
      <div className={cn('px-5 py-4 flex items-center gap-3 border-b border-[var(--border-subtle)]', meta.headerBg)}>
        <Icon size={16} className="text-[var(--text-secondary)] shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)]">{meta.label}</p>
          <p className="text-xs text-[var(--text-muted)] truncate">{meta.sublabel}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-lg border', badgeClass[worstStatus])}>
            {operational}/{services.length}
          </span>
          {degraded > 0 && <span className="text-xs text-warning font-medium">{degraded} degraded</span>}
        </div>
      </div>

      <div className="p-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {services.map((svc) => <ServiceCard key={svc.name} svc={svc} tl={tl} />)}
      </div>
    </div>
  )
}

export default function AdminSystemPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [lastUpdated, setLastUpdated] = useState(new Date().toLocaleTimeString('ja-JP'))
  const [refreshing, setRefreshing] = useState(false)

  const operational = serviceStatuses.filter((s) => s.status === 'operational').length
  const degraded = serviceStatuses.filter((s) => s.status === 'degraded').length
  const down = serviceStatuses.filter((s) => s.status === 'down').length
  const overallStatus = down > 0 ? 'down' : degraded > 0 ? 'degraded' : 'operational'

  const overallBadge: Record<string, string> = {
    operational: 'bg-positive/10 text-positive border-positive/30',
    degraded: 'bg-warning/10 text-warning border-warning/30',
    down: 'bg-negative/10 text-negative border-negative/30',
  }
  const overallLabelMap: Record<string, string> = {
    operational: tl.admin.operational,
    degraded: tl.admin.degraded,
    down: tl.admin.down,
  }

  const layers: ServiceStatus['layer'][] = ['foundation', 'cmp', 'rap']

  function handleRefresh() {
    setRefreshing(true)
    setTimeout(() => { setLastUpdated(new Date().toLocaleTimeString('ja-JP')); setRefreshing(false) }, 800)
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.admin.systemTitle}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{lastUpdated}</p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="h-9 px-4 rounded-lg text-sm font-medium bg-transparent text-[var(--text-secondary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-3)] transition-all flex items-center gap-2 disabled:opacity-60"
        >
          <RefreshCw size={14} className={cn(refreshing && 'animate-spin')} />
          {tl.admin.refresh}
        </button>
      </div>

      <div className={cn('rounded-xl border px-4 py-3 flex items-center gap-3', overallBadge[overallStatus])}>
        <Server size={15} className="shrink-0" />
        <span className="text-sm font-medium">{overallLabelMap[overallStatus]}</span>
        <span className="text-xs opacity-70 ml-1">— Unified Ad Platform (GCP)</span>
        <span className="ml-auto text-xs opacity-70">
          {operational} operational · {degraded} degraded · {down} down ({serviceStatuses.length} services)
        </span>
      </div>

      <div className="flex flex-col gap-5">
        {layers.map((layer) => (
          <LayerSection
            key={layer}
            layer={layer}
            services={serviceStatuses.filter((s) => s.layer === layer)}
            tl={tl}
          />
        ))}
      </div>
    </div>
  )
}
