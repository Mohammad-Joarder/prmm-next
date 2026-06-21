'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Target,
  FileBarChart2,
  Users,
  CreditCard,
  Settings,
  Briefcase,
  Store,
  BarChart3,
  Zap,
  PlugZap,
  Key,
  Webhook,
  FlaskConical,
  ScrollText,
  Cog,
  Shield,
  Activity,
  GitBranch,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutGrid,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import type { UserRole } from '@/lib/types'

// ─── Types ─────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string
  href: string
  icon: React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>
  iconStyle?: React.CSSProperties
  badge?: number
}

interface NavGroup {
  title?: string
  items: NavItem[]
}

// ─── Nav item component ────────────────────────────────────────────────────────

function NavItemLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive =
    pathname === item.href ||
    (item.href !== '/' && pathname.startsWith(item.href + '/')) ||
    (item.href !== '/' && pathname.startsWith(item.href + '?'))

  const Icon = item.icon

  return (
    <Link
      href={item.href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-[13px] transition-colors relative group"
      style={{
        color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
        background: isActive ? 'var(--surface-active)' : 'transparent',
        fontWeight: isActive ? 500 : 400,
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          const el = e.currentTarget as HTMLAnchorElement
          el.style.color = 'var(--text-primary)'
          el.style.background = 'var(--surface-hover)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          const el = e.currentTarget as HTMLAnchorElement
          el.style.color = 'var(--text-secondary)'
          el.style.background = 'transparent'
        }
      }}
    >
      {/* Active left-border indicator */}
      {isActive && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-r"
          style={{ background: 'var(--brand)' }}
        />
      )}

      <Icon
        size={15}
        className="shrink-0"
        style={
          item.iconStyle
            ? item.iconStyle
            : { color: isActive ? 'var(--text-primary)' : 'var(--text-muted)' }
        }
      />
      <span className="truncate flex-1">{item.label}</span>

      {/* Badge */}
      {item.badge !== undefined && item.badge > 0 && (
        <span
          className="ml-auto text-[10px] font-semibold px-1.5 py-0 rounded-full"
          style={{
            background: 'var(--surface-3)',
            color: 'var(--text-secondary)',
            minWidth: 18,
            textAlign: 'center',
          }}
        >
          {item.badge}
        </span>
      )}
    </Link>
  )
}

// ─── Section header ────────────────────────────────────────────────────────────

function SectionTitle({ title }: { title: string }) {
  return (
    <p
      className="section-title px-3 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-widest"
      style={{ color: 'var(--text-muted)' }}
    >
      {title}
    </p>
  )
}

// ─── Nav section ───────────────────────────────────────────────────────────────

function NavSection({ group, pathname }: { group: NavGroup; pathname: string }) {
  return (
    <div>
      {group.title && <SectionTitle title={group.title} />}
      <div className="space-y-0.5">
        {group.items.map((item) => (
          <NavItemLink key={item.href} item={item} pathname={pathname} />
        ))}
      </div>
    </div>
  )
}

// ─── Product groups collapsible section ────────────────────────────────────────

interface ProductGroupItem {
  key: string
  label: string
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>
  iconStyle: React.CSSProperties
  href: string
  badge: number
}

function ProductGroupsSection({
  title,
  items,
  pathname,
}: {
  title: string
  items: ProductGroupItem[]
  pathname: string
}) {
  const [open, setOpen] = useState(true)

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between w-full px-3 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-widest transition-colors"
        style={{ color: 'var(--text-muted)' }}
        onMouseEnter={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'
        }}
      >
        <span>{title}</span>
        {open ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
      </button>

      {open && (
        <div className="space-y-0.5">
          {items.map((pg) => {
            const Icon = pg.icon
            // Active if the path is campaigns AND query param group matches
            const isActive =
              pathname.startsWith('/merchant/campaigns') &&
              (typeof window !== 'undefined'
                ? new URLSearchParams(window.location.search).get('group') === pg.key
                : false)

            return (
              <Link
                key={pg.key}
                href={pg.href}
                className="flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-[13px] transition-colors relative"
                style={{
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--surface-active)' : 'transparent',
                  fontWeight: isActive ? 500 : 400,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    const el = e.currentTarget as HTMLAnchorElement
                    el.style.color = 'var(--text-primary)'
                    el.style.background = 'var(--surface-hover)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    const el = e.currentTarget as HTMLAnchorElement
                    el.style.color = 'var(--text-secondary)'
                    el.style.background = 'transparent'
                  }
                }}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-0.5 rounded-r"
                    style={{ background: 'var(--brand)' }}
                  />
                )}
                <Icon size={15} style={pg.iconStyle} />
                <span className="truncate flex-1">{pg.label}</span>
                {pg.badge > 0 && (
                  <span
                    className="text-[10px] font-semibold px-1.5 rounded-full"
                    style={{
                      background: 'var(--surface-3)',
                      color: 'var(--text-secondary)',
                      minWidth: 18,
                      textAlign: 'center',
                    }}
                  >
                    {pg.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ─── Sidebar ───────────────────────────────────────────────────────────────────

interface SidebarProps {
  role: UserRole
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname          = usePathname()
  const language          = useAppStore((s) => s.language)
  const delegatedMerchant = useAppStore((s) => s.delegatedMerchant)
  const campaigns         = useAppStore((s) => s.campaigns)

  const tl = t(language)

  // Top offset must clear topbar + optional delegation banner
  const topOffset = delegatedMerchant ? 88 : 56

  // Live campaign counts per product group
  const liveCounts = {
    event:     campaigns.filter((c) => c.productGroup === 'event'     && c.status === 'live').length,
    awareness: campaigns.filter((c) => c.productGroup === 'awareness' && c.status === 'live').length,
    direct:    campaigns.filter((c) => c.productGroup === 'direct'    && c.status === 'live').length,
  }

  // ── Per-role nav groups ────────────────────────────────────────────────────

  const merchantGroups: NavGroup[] = [
    {
      title: tl.nav.overview,
      items: [
        { label: tl.nav.dashboard,  href: '/merchant/dashboard',  icon: LayoutDashboard },
        { label: tl.nav.campaigns,  href: '/merchant/campaigns',  icon: Target },
        { label: tl.nav.reports,    href: '/merchant/reports',    icon: FileBarChart2 },
      ],
    },
    {
      title: tl.nav.assets,
      items: [
        { label: tl.nav.audiences, href: '/merchant/audiences', icon: Users },
        { label: tl.nav.billing,   href: '/merchant/billing',   icon: CreditCard },
        { label: tl.nav.settings,  href: '/merchant/settings',  icon: Settings },
      ],
    },
  ]

  const productGroupItems: ProductGroupItem[] = [
    {
      key: 'event',
      label: `① ${tl.groups.event}`,
      icon: Zap,
      iconStyle: { color: '#EAB308' },
      href: '/merchant/campaigns?group=event',
      badge: liveCounts.event,
    },
    {
      key: 'awareness',
      label: `② ${tl.groups.awareness}`,
      icon: BarChart3,
      iconStyle: { color: '#3B82F6' },
      href: '/merchant/campaigns?group=awareness',
      badge: liveCounts.awareness,
    },
    {
      key: 'direct',
      label: `③ ${tl.groups.direct}`,
      icon: Target,
      iconStyle: { color: '#BF0000' },
      href: '/merchant/campaigns?group=direct',
      badge: liveCounts.direct,
    },
  ]

  const eccGroups: NavGroup[] = [
    {
      items: [
        { label: tl.nav.portfolio,     href: '/ecc/portfolio',  icon: Briefcase },
        { label: tl.nav.allMerchants,  href: '/ecc/merchants',  icon: Store },
        { label: tl.nav.bulkActions,   href: '/ecc/bulk',       icon: Layers },
        { label: tl.nav.auditLog,      href: '/ecc/audit',      icon: ScrollText },
      ],
    },
  ]

  const agencyGroups: NavGroup[] = [
    {
      title: tl.nav.developer,
      items: [
        { label: tl.nav.apiReference, href: '/agency/api-reference', icon: PlugZap },
        { label: tl.nav.apiKeys,      href: '/agency/keys',          icon: Key },
        { label: tl.nav.webhooks,     href: '/agency/webhooks',      icon: Webhook },
        { label: tl.nav.sandbox,      href: '/agency/sandbox',       icon: FlaskConical },
        { label: tl.nav.auditLog,     href: '/agency/audit',         icon: ScrollText },
      ],
    },
  ]

  const adminGroups: NavGroup[] = [
    {
      title: tl.nav.platform,
      items: [
        { label: tl.nav.configEngine,  href: '/admin/config',     icon: Cog },
        { label: tl.nav.ngRules,       href: '/admin/ng-rules',   icon: Shield },
        { label: tl.nav.systemStatus,  href: '/admin/system',     icon: Activity },
        { label: tl.nav.migration,     href: '/admin/migration',  icon: GitBranch },
      ],
    },
  ]

  const groups: NavGroup[] =
    role === 'merchant' ? merchantGroups :
    role === 'ecc'      ? eccGroups :
    role === 'agency'   ? agencyGroups :
    adminGroups

  return (
    <aside
      className="fixed left-0 bottom-0 z-30 w-[228px] flex flex-col overflow-y-auto overflow-x-hidden"
      style={{
        top: topOffset,
        background: 'var(--surface-1)',
        borderRight: '1px solid var(--border-subtle)',
        transition: 'top 200ms ease',
      }}
    >
      {/* ── Nav items ─────────────────────────────────────── */}
      <nav className="flex-1 py-3 px-2 space-y-0">
        {groups.map((group, i) => (
          <NavSection key={i} group={group} pathname={pathname} />
        ))}

        {/* Product groups (merchant only) */}
        {role === 'merchant' && (
          <ProductGroupsSection
            title={tl.nav.productGroups}
            items={productGroupItems}
            pathname={pathname}
          />
        )}
      </nav>

      {/* ── Bottom footer ─────────────────────────────────── */}
      <div
        className="px-4 py-3 flex items-center justify-between shrink-0"
        style={{ borderTop: '1px solid var(--border-subtle)' }}
      >
        <span
          className="text-[10px] font-mono px-2 py-0.5 rounded"
          style={{
            color: 'var(--text-muted)',
            background: 'var(--surface-3)',
          }}
        >
          v2.4.1-beta
        </span>

        <Link
          href="/flows"
          className="flex items-center gap-1 text-[11px] transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)'
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-muted)'
          }}
        >
          <LayoutGrid size={11} />
          <span>{tl.nav.userFlows}</span>
        </Link>
      </div>
    </aside>
  )
}
