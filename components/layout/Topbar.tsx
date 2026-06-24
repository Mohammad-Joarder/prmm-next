'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Bell,
  LayoutGrid,
  ChevronDown,
  Globe,
  Moon,
  Sun,
  LogOut,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import type { UserRole } from '@/lib/types'

// ─── Role definitions ──────────────────────────────────────────────────────────

interface RoleDef {
  key: UserRole
  emoji: string
  route: string
}

const ROLES: RoleDef[] = [
  { key: 'merchant', emoji: '🏪', route: '/merchant/dashboard' },
  { key: 'ecc',      emoji: '👔', route: '/ecc/portfolio' },
  { key: 'agency',   emoji: '🔌', route: '/agency/api-reference' },
  { key: 'admin',    emoji: '⚙️', route: '/admin/config' },
]

// ─── Rakuten logo ──────────────────────────────────────────────────────────────

function RakutenLogo() {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="14" cy="14" r="14" fill="#BF0000" />
        <text
          x="14"
          y="19.5"
          textAnchor="middle"
          fill="white"
          fontSize="15"
          fontWeight="700"
          fontFamily="Arial, sans-serif"
        >
          R
        </text>
      </svg>
      <span
        className="font-semibold text-[15px] tracking-tight"
        style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--text-primary)' }}
      >
        PRMM-Next-2
      </span>
    </div>
  )
}

// ─── Delegation banner ─────────────────────────────────────────────────────────

interface DelegationBannerProps {
  merchantName: string
  onExit: () => void
  bannerLabel: string
  auditNote: string
  exitLabel: string
}

function DelegationBanner({
  merchantName,
  onExit,
  bannerLabel,
  auditNote,
  exitLabel,
}: DelegationBannerProps) {
  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 backdrop-blur-sm"
      style={{
        height: 32,
        background: 'rgba(30, 48, 80, 0.95)',
        borderBottom: '1px solid rgba(59, 130, 246, 0.35)',
      }}
    >
      {/* Left: icon + merchant identity + audit note */}
      <div className="flex items-center gap-2 text-[11px] font-medium text-blue-200 min-w-0">
        <span className="shrink-0" aria-hidden="true">👔</span>
        <span className="shrink-0 text-blue-100">{bannerLabel}:</span>
        <span className="font-semibold text-white truncate max-w-[200px]">
          {merchantName}
        </span>
        <span
          className="hidden sm:flex items-center gap-1 shrink-0"
          style={{ color: 'rgba(147,197,253,0.7)' }}
        >
          <span className="w-px h-3 bg-blue-600 mx-1" />
          {auditNote}
        </span>
      </div>

      {/* Right: exit button */}
      <button
        onClick={onExit}
        className="shrink-0 px-3 py-0.5 rounded text-[11px] font-semibold text-white transition-colors"
        style={{ background: '#BF0000' }}
        onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#A00000')}
        onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = '#BF0000')}
      >
        {exitLabel}
      </button>
    </div>
  )
}

// ─── Role switcher ─────────────────────────────────────────────────────────────

interface RoleSwitcherProps {
  activeRole: UserRole
  onSwitch: (r: RoleDef) => void
  labels: Record<UserRole, string>
}

function RoleSwitcher({ activeRole, onSwitch, labels }: RoleSwitcherProps) {
  return (
    <nav
      className="flex items-center p-1 rounded-full"
      style={{ background: 'var(--surface-3)' }}
      aria-label="Role switcher"
    >
      {ROLES.map((r) => {
        const isActive = activeRole === r.key
        return (
          <button
            key={r.key}
            onClick={() => onSwitch(r)}
            aria-pressed={isActive}
            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150 whitespace-nowrap"
            style={
              isActive
                ? { background: 'var(--brand)', color: '#fff' }
                : { color: 'var(--text-secondary)' }
            }
            onMouseEnter={(e) => {
              if (!isActive) {
                const el = e.currentTarget as HTMLButtonElement
                el.style.color = 'var(--text-primary)'
                el.style.background = 'var(--surface-hover)'
              }
            }}
            onMouseLeave={(e) => {
              if (!isActive) {
                const el = e.currentTarget as HTMLButtonElement
                el.style.color = 'var(--text-secondary)'
                el.style.background = 'transparent'
              }
            }}
          >
            <span aria-hidden="true">{r.emoji}</span>
            <span>{labels[r.key]}</span>
          </button>
        )
      })}
    </nav>
  )
}

// ─── Language toggle ───────────────────────────────────────────────────────────

interface LangToggleProps {
  currentLang: 'ja' | 'en'
  onToggle: () => void
}

function LangToggle({ currentLang, onToggle }: LangToggleProps) {
  return (
    <button
      onClick={onToggle}
      title="Toggle language"
      className="flex items-center gap-1.5 px-2 py-1.5 rounded-md text-[12px] font-semibold transition-colors"
      style={{ color: 'var(--text-secondary)' }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = 'var(--text-primary)'
        el.style.background = 'var(--surface-3)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = 'var(--text-secondary)'
        el.style.background = 'transparent'
      }}
    >
      <Globe size={15} />
      <span
        className="rounded px-1 py-0 leading-4 text-[10px] font-bold tracking-wider"
        style={{ background: 'var(--surface-3)', color: 'var(--text-primary)' }}
      >
        {currentLang.toUpperCase()}
      </span>
    </button>
  )
}

// ─── Theme toggle ──────────────────────────────────────────────────────────────

interface ThemeToggleProps {
  isDark: boolean
  onToggle: () => void
}

function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <button
      onClick={onToggle}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="p-1.5 rounded-md transition-colors"
      style={{ color: 'var(--text-secondary)' }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = 'var(--text-primary)'
        el.style.background = 'var(--surface-3)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = 'var(--text-secondary)'
        el.style.background = 'transparent'
      }}
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}

// ─── Notification bell ─────────────────────────────────────────────────────────

function NotificationBell({ count }: { count: number }) {
  return (
    <button
      className="relative p-1.5 rounded-md transition-colors"
      style={{ color: 'var(--text-secondary)' }}
      title="Notifications"
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = 'var(--text-primary)'
        el.style.background = 'var(--surface-3)'
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLButtonElement
        el.style.color = 'var(--text-secondary)'
        el.style.background = 'transparent'
      }}
    >
      <Bell size={17} />
      {count > 0 && (
        <span
          className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 rounded-full text-white text-[9px] font-bold flex items-center justify-center"
          style={{ background: '#BF0000' }}
        >
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  )
}

// ─── Avatar chip ───────────────────────────────────────────────────────────────

function AvatarChip({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((w) => w[0] ?? '')
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="flex items-center gap-2 pl-1">
      <span
        className="hidden sm:block text-[13px] max-w-[120px] truncate"
        style={{ color: 'var(--text-secondary)' }}
        title={name}
      >
        {name}
      </span>
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-bold select-none shrink-0"
        style={{ background: '#BF0000' }}
        aria-label={`Avatar for ${name}`}
      >
        {initials}
      </div>
    </div>
  )
}

// ─── Topbar ────────────────────────────────────────────────────────────────────

export default function Topbar() {
  const router = useRouter()

  const role            = useAppStore((s) => s.role)
  const currentMerchant = useAppStore((s) => s.currentMerchant)
  const delegatedMerchant = useAppStore((s) => s.delegatedMerchant)
  const language        = useAppStore((s) => s.language)
  const theme           = useAppStore((s) => s.theme)
  const setRole         = useAppStore((s) => s.setRole)
  const exitDelegation  = useAppStore((s) => s.exitDelegation)
  const setLanguage     = useAppStore((s) => s.setLanguage)
  const setTheme        = useAppStore((s) => s.setTheme)

  const tl = t(language)

  function handleRoleSwitch(r: RoleDef) {
    setRole(r.key)
    router.push(r.route)
  }

  function handleLangToggle() {
    setLanguage(language === 'ja' ? 'en' : 'ja')
  }

  function handleThemeToggle() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const hasBanner = !!delegatedMerchant
  const topPosition = hasBanner ? 'top-8' : 'top-0'

  return (
    <>
      {/* ── Delegation banner ─────────────────────────────── */}
      {hasBanner && delegatedMerchant && (
        <DelegationBanner
          merchantName={delegatedMerchant.name}
          onExit={exitDelegation}
          bannerLabel={tl.topbar.delegationBanner}
          auditNote={tl.topbar.delegationNote}
          exitLabel={tl.topbar.exitDelegation}
        />
      )}

      {/* ── Main topbar ───────────────────────────────────── */}
      <header
        className={`fixed left-0 right-0 z-40 h-14 flex items-center justify-between px-4 gap-4 ${topPosition}`}
        style={{
          background: 'var(--surface-1)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        {/* LEFT: Logo */}
        <div className="flex-[0_0_auto] w-[180px]">
          <Link href="/" className="flex items-center outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] rounded">
            <RakutenLogo />
          </Link>
        </div>

        {/* CENTER: Role switcher */}
        <div className="flex-1 flex justify-center">
          <RoleSwitcher
            activeRole={role}
            onSwitch={handleRoleSwitch}
            labels={{
              merchant: tl.roles.merchant,
              ecc:      tl.roles.ecc,
              agency:   tl.roles.agency,
              admin:    tl.roles.admin,
            }}
          />
        </div>

        {/* RIGHT: Controls */}
        <div className="flex-[0_0_auto] w-[180px] flex items-center justify-end gap-1">
          {/* User flows button */}
          <button
            onClick={() => router.push('/flows')}
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12px] font-medium transition-colors"
            style={{
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-default)',
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget as HTMLButtonElement
              el.style.color = 'var(--text-primary)'
              el.style.borderColor = 'var(--border-default)'
              el.style.background = 'var(--surface-3)'
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget as HTMLButtonElement
              el.style.color = 'var(--text-secondary)'
              el.style.background = 'transparent'
            }}
          >
            <LayoutGrid size={13} />
            <span>{tl.nav.userFlows}</span>
          </button>

          {/* Language toggle */}
          <LangToggle currentLang={language} onToggle={handleLangToggle} />

          {/* Theme toggle */}
          <ThemeToggle isDark={theme === 'dark'} onToggle={handleThemeToggle} />

          {/* Notification bell */}
          <NotificationBell count={3} />

          {/* Vertical divider */}
          <span
            className="w-px h-5 mx-1 shrink-0"
            style={{ background: 'var(--border-default)' }}
          />

          {/* Avatar */}
          <AvatarChip name={currentMerchant.name} />
        </div>
      </header>
    </>
  )
}
