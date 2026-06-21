import { cn } from '@/lib/utils'
import type { CampaignStatus, ProductGroup } from '@/lib/types'

// ─── Types ────────────────────────────────────────────────────────────────────

type BadgeVariant =
  | 'default'
  | 'live'
  | 'paused'
  | 'review'
  | 'ended'
  | 'draft'
  | 'event'
  | 'awareness'
  | 'direct'
  | 'positive'
  | 'negative'
  | 'warning'
  | 'info'

type BadgeSize = 'sm' | 'md'

interface BadgeProps {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
  pulse?: boolean
  children: React.ReactNode
  className?: string
}

// ─── Variant → inline style map ───────────────────────────────────────────────

type StyleMap = {
  backgroundColor: string
  color: string
  border?: string
}

const VARIANT_STYLE: Record<BadgeVariant, StyleMap> = {
  default:   { backgroundColor: 'var(--surface-3)',        color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' },
  live:      { backgroundColor: 'var(--status-live-bg)',   color: 'var(--status-live)' },
  paused:    { backgroundColor: 'var(--status-paused-bg)', color: 'var(--status-paused)' },
  review:    { backgroundColor: 'var(--status-review-bg)', color: 'var(--status-review)' },
  ended:     { backgroundColor: 'var(--surface-3)',        color: 'var(--text-muted)',      border: '1px solid var(--border-subtle)' },
  draft:     { backgroundColor: 'var(--surface-3)',        color: 'var(--text-muted)',      border: '1px solid var(--border-subtle)' },
  event:     { backgroundColor: 'var(--event-bg)',         color: 'var(--event)',           border: '1px solid var(--event-border)' },
  awareness: { backgroundColor: 'var(--awareness-bg)',     color: 'var(--awareness)',       border: '1px solid var(--awareness-border)' },
  direct:    { backgroundColor: 'var(--direct-bg)',        color: 'var(--direct)',          border: '1px solid var(--direct-border)' },
  positive:  { backgroundColor: 'var(--positive-bg)',      color: 'var(--positive)' },
  negative:  { backgroundColor: 'var(--negative-bg)',      color: 'var(--negative)' },
  warning:   { backgroundColor: 'var(--warning-bg)',       color: 'var(--warning)' },
  info:      { backgroundColor: 'var(--info-bg)',          color: 'var(--info)' },
}

const SIZE_CLASS: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-[10px]',
  md: 'px-2   py-0.5 text-[11px]',
}

// ─── Badge ────────────────────────────────────────────────────────────────────

export function Badge({
  variant = 'default',
  size = 'sm',
  dot = false,
  pulse = false,
  children,
  className,
}: BadgeProps) {
  const styles = VARIANT_STYLE[variant]

  return (
    <span
      style={{
        backgroundColor: styles.backgroundColor,
        color: styles.color,
        border: styles.border ?? 'none',
      }}
      className={cn(
        'inline-flex items-center gap-1 font-semibold rounded-full',
        SIZE_CLASS[size],
        className
      )}
    >
      {dot && (
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            backgroundColor: 'currentColor',
            flexShrink: 0,
          }}
          className={cn(pulse && 'animate-pulse')}
          aria-hidden
        />
      )}
      {children}
    </span>
  )
}

// ─── Convenience wrappers ─────────────────────────────────────────────────────

const STATUS_MAP: Record<CampaignStatus, BadgeVariant> = {
  live:    'live',
  paused:  'paused',
  review:  'review',
  ended:   'ended',
  draft:   'draft',
}

interface StatusBadgeProps {
  status: CampaignStatus
  label?: string
  size?: BadgeSize
}

export function StatusBadge({ status, label, size = 'sm' }: StatusBadgeProps) {
  const DEFAULT_LABELS: Record<CampaignStatus, string> = {
    live:    'Live',
    paused:  'Paused',
    review:  'In Review',
    ended:   'Ended',
    draft:   'Draft',
  }

  return (
    <Badge
      variant={STATUS_MAP[status]}
      size={size}
      dot
      pulse={status === 'live'}
    >
      {label ?? DEFAULT_LABELS[status]}
    </Badge>
  )
}

const GROUP_MAP: Record<ProductGroup, BadgeVariant> = {
  event:     'event',
  awareness: 'awareness',
  direct:    'direct',
}

interface GroupBadgeProps {
  group: ProductGroup
  label?: string
  size?: BadgeSize
}

export function GroupBadge({ group, label, size = 'sm' }: GroupBadgeProps) {
  const DEFAULT_LABELS: Record<ProductGroup, string> = {
    event:     '① Event',
    awareness: '② Awareness',
    direct:    '③ Direct',
  }

  return (
    <Badge variant={GROUP_MAP[group]} size={size}>
      {label ?? DEFAULT_LABELS[group]}
    </Badge>
  )
}

export default Badge
