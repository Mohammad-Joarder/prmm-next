import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ProductGroup, CampaignStatus, MerchantStatus } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, short = false): string {
  if (short) {
    if (amount >= 1_000_000) return `¥${(amount / 1_000_000).toFixed(1)}M`
    if (amount >= 1_000) return `¥${(amount / 1_000).toFixed(0)}k`
  }
  return `¥${amount.toLocaleString('ja-JP')}`
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`
  return n.toString()
}

export function formatPercent(n: number, decimals = 1): string {
  return `${n.toFixed(decimals)}%`
}

export const groupColors: Record<ProductGroup, { text: string; bg: string; border: string; label: string }> = {
  event: { text: 'text-event', bg: 'bg-event-bg', border: 'border-event-border', label: '① Event' },
  awareness: { text: 'text-awareness', bg: 'bg-awareness-bg', border: 'border-awareness-border', label: '② Awareness' },
  direct: { text: 'text-direct', bg: 'bg-direct-bg', border: 'border-direct-border', label: '③ Direct' },
}

export const statusConfig: Record<CampaignStatus, { label: string; dot: string; text: string; bg: string }> = {
  live: { label: 'ライブ', dot: 'bg-status-live', text: 'text-status-live', bg: 'bg-status-live-bg' },
  paused: { label: '一時停止', dot: 'bg-status-paused', text: 'text-status-paused', bg: 'bg-status-paused-bg' },
  review: { label: '審査中', dot: 'bg-status-review', text: 'text-status-review', bg: 'bg-status-review-bg' },
  ended: { label: '終了', dot: 'bg-status-ended', text: 'text-text-muted', bg: 'bg-surface-3' },
  draft: { label: 'ドラフト', dot: 'bg-status-paused', text: 'text-text-secondary', bg: 'bg-surface-3' },
}

export const merchantStatusConfig: Record<MerchantStatus, { label: string; color: string; bg: string }> = {
  healthy: { label: '良好', color: 'text-positive', bg: 'bg-positive-bg' },
  attention: { label: '要注意', color: 'text-negative', bg: 'bg-negative-bg' },
  renewal: { label: '更新期限', color: 'text-warning', bg: 'bg-warning-bg' },
  new: { label: '新規', color: 'text-info', bg: 'bg-info-bg' },
}

export function groupLabel(group: ProductGroup): string {
  return groupColors[group]?.label ?? group
}

export function deltaLabel(value: number, prefix = ''): string {
  const sign = value >= 0 ? '↑' : '↓'
  return `${sign}${prefix}${Math.abs(value).toLocaleString()}`
}

export function truncate(s: string, max = 40): string {
  return s.length > max ? s.slice(0, max - 1) + '…' : s
}
