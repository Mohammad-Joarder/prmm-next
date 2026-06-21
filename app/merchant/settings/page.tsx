'use client'

import { useState, useEffect } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import * as Switch from '@radix-ui/react-switch'
import {
  Save, UserPlus, Check, Copy, Moon, Sun, Monitor,
  Globe, AlignJustify, AlignCenter, AlignLeft,
} from 'lucide-react'
import { merchants } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import type { Theme } from '@/lib/store'
import type { Language } from '@/lib/i18n'
import { t } from '@/lib/i18n'
import { cn } from '@/lib/utils'

// ── Shared input style ────────────────────────────────────────────────────────

const inputBase =
  'rounded-lg px-3 py-2.5 text-[13px] outline-none transition-colors w-full'

function inputStyle(disabled?: boolean): React.CSSProperties {
  return {
    background: disabled ? 'var(--surface-3)' : 'var(--surface-3)',
    border: '1px solid var(--border-subtle)',
    color: disabled ? 'var(--text-muted)' : 'var(--text-primary)',
    opacity: disabled ? 0.65 : 1,
    cursor: disabled ? 'not-allowed' : 'text',
  }
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function SectionCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4"
      style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}
    >
      {title && (
        <h2 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          {title}
        </h2>
      )}
      {children}
    </div>
  )
}

// ── Tab trigger style helper ─────────────────────────────────────────────────

function tabTriggerCls(active: boolean) {
  return cn(
    'text-[13px] font-medium px-4 py-2.5 border-b-2 transition-colors -mb-px whitespace-nowrap',
    active
      ? 'border-b-[var(--brand)] text-[var(--text-primary)]'
      : 'border-b-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
  )
}

// ── Account tab ───────────────────────────────────────────────────────────────

function AccountTab() {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const merchant = merchants.sano
  const [bizName, setBizName] = useState(merchant.nameJa)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)

  function handleSave() {
    setSaving(true)
    setTimeout(() => { setSaving(false); showToast(tl.settings.saved, 'success') }, 700)
  }

  function handleCopyId() {
    navigator.clipboard?.writeText(merchant.id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="基本情報">
        <FieldRow label={tl.settings.bizName}>
          <input
            value={bizName}
            onChange={(e) => setBizName(e.target.value)}
            className={inputBase}
            style={inputStyle()}
          />
        </FieldRow>

        <FieldRow label={tl.settings.merchantId}>
          <div className="relative">
            <input value={merchant.id} readOnly className={inputBase} style={inputStyle(true)} />
            <button
              onClick={handleCopyId}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              {copied ? <Check size={13} style={{ color: 'var(--positive)' }} /> : <Copy size={13} />}
            </button>
          </div>
        </FieldRow>

        <FieldRow label={tl.settings.plan}>
          <div className="flex items-center gap-2">
            <input value={merchant.plan} readOnly className={cn(inputBase, 'flex-1')} style={inputStyle(true)} />
            <span
              className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg whitespace-nowrap"
              style={{
                background: 'var(--surface-3)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            >
              {tl.settings.shopRank} {merchant.shopRank}
            </span>
          </div>
        </FieldRow>

        <FieldRow label={tl.settings.eccContact}>
          <input value={merchant.ecc} readOnly className={inputBase} style={inputStyle(true)} />
        </FieldRow>

        <FieldRow label="タイムゾーン">
          <input value={merchant.timezone} readOnly className={inputBase} style={inputStyle(true)} />
        </FieldRow>
      </SectionCard>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="h-9 px-5 rounded-lg text-[13px] font-semibold text-white transition-all disabled:opacity-60 inline-flex items-center gap-2"
          style={{ background: 'var(--brand)' }}
        >
          <Save size={14} />
          {saving ? tl.settings.saving : tl.settings.save}
        </button>
      </div>
    </div>
  )
}

// ── Team tab ──────────────────────────────────────────────────────────────────

const TEAM_MEMBERS = [
  { name: '佐野 太郎',            role: 'オーナー',         lastLogin: '本日 09:42' },
  { name: '田中 恵子',            role: 'ECC (閲覧・編集)', lastLogin: '本日 08:15' },
  { name: '山本 怜',              role: 'ECC (閲覧のみ)',    lastLogin: '2日前' },
  { name: 'ag_9920 (Agency API)', role: 'Agency API',       lastLogin: '昨日 23:00' },
]

const ROLE_STYLE: Record<string, React.CSSProperties> = {
  'オーナー':         { background: 'rgba(191,0,0,0.08)', color: 'var(--brand)',    border: '1px solid rgba(191,0,0,0.25)' },
  'ECC (閲覧・編集)': { background: 'var(--info-bg)',     color: 'var(--info)',      border: '1px solid var(--info-border, rgba(56,142,210,0.35))' },
  'ECC (閲覧のみ)':   { background: 'var(--info-bg)',     color: 'var(--info)',      border: '1px solid var(--info-border, rgba(56,142,210,0.35))' },
  'Agency API':       { background: 'var(--surface-3)',   color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' },
}

function TeamTab() {
  const { showToast, language } = useAppStore()
  const tl = t(language)

  return (
    <div className="flex flex-col gap-5">
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border-subtle)' }}
      >
        <div
          className="px-5 py-4 flex items-center justify-between"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <h2 className="text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
            メンバー一覧
          </h2>
          <button
            onClick={() => showToast('招待メールを送信する画面を開きます', 'info')}
            className="h-8 px-3 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all"
            style={{
              background: 'rgba(191,0,0,0.08)',
              color: 'var(--brand)',
              border: '1px solid rgba(191,0,0,0.25)',
            }}
          >
            <UserPlus size={13} />
            {tl.settings.inviteMember}
          </button>
        </div>

        <table className="w-full">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
              {[tl.settings.name, tl.settings.role, tl.settings.lastLogin].map((h) => (
                <th
                  key={h}
                  className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TEAM_MEMBERS.map((m, i) => (
              <tr
                key={m.name}
                className="transition-colors"
                style={{ borderBottom: i < TEAM_MEMBERS.length - 1 ? '1px solid var(--border-subtle)' : undefined }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = 'var(--surface-hover)' }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '' }}
              >
                <td className="px-5 py-3.5 text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {m.name}
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                    style={ROLE_STYLE[m.role] ?? ROLE_STYLE['Agency API']}
                  >
                    {m.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  {m.lastLogin}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Notifications tab ─────────────────────────────────────────────────────────

const NOTIF_ITEMS = [
  { id: 'campaign_status', labelKey: 'notifCampaignStatus' as const, desc: 'ライブ・一時停止・審査完了時に通知', default: true },
  { id: 'budget',          labelKey: 'notifBudget'         as const, desc: 'クレジットが残り15%を下回ったとき', default: true },
  { id: 'daily_summary',   labelKey: 'notifDailySummary'   as const, desc: '毎日18:00 (JST) にパフォーマンスを配信', default: true },
  { id: 'invoice',         labelKey: 'notifInvoice'        as const, desc: '月次請求書が発行されたとき',         default: true },
  { id: 'ecc_message',     labelKey: 'notifEcc'            as const, desc: 'ECCからのアドバイスや推奨が届いたとき', default: true },
  { id: 'weekly',          labelKey: 'notifWeekly'         as const, desc: '毎週月曜 09:00 (JST)',             default: false },
  { id: 'anomalies',       labelKey: 'notifAnomalies'      as const, desc: 'ROAS急落・予算異常を自動検知',       default: false },
]

function NotificationsTab() {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const [states, setStates] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIF_ITEMS.map((n) => [n.id, n.default]))
  )

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="メール通知">
        <div className="flex flex-col">
          {NOTIF_ITEMS.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center justify-between py-3.5"
              style={{ borderBottom: idx < NOTIF_ITEMS.length - 1 ? '1px solid var(--border-subtle)' : undefined }}
            >
              <div className="flex flex-col gap-0.5 pr-4">
                <span className="text-[13px]" style={{ color: 'var(--text-primary)' }}>
                  {tl.settings[item.labelKey]}
                </span>
                <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {item.desc}
                </span>
              </div>
              <Switch.Root
                checked={states[item.id]}
                onCheckedChange={(v) => setStates((s) => ({ ...s, [item.id]: v }))}
                className="w-9 h-5 rounded-full transition-colors relative outline-none shrink-0"
                style={{
                  background: states[item.id] ? 'var(--brand)' : 'var(--surface-3)',
                  border: states[item.id] ? 'none' : '1px solid var(--border-default)',
                }}
              >
                <Switch.Thumb className="block w-4 h-4 bg-white rounded-full shadow-sm transition-transform data-[state=checked]:translate-x-4 translate-x-0.5" />
              </Switch.Root>
            </div>
          ))}
        </div>
      </SectionCard>
      <div className="flex justify-end">
        <button
          onClick={() => showToast('通知設定を保存しました', 'success')}
          className="h-9 px-5 rounded-lg text-[13px] font-semibold text-white transition-all inline-flex items-center gap-2"
          style={{ background: 'var(--brand)' }}
        >
          <Save size={14} />
          {tl.settings.save}
        </button>
      </div>
    </div>
  )
}

// ── API tab ───────────────────────────────────────────────────────────────────

const BQ_OPTIONS = [
  { value: 'none',     label: '無効 (エクスポートしない)' },
  { value: 'daily',    label: '毎日 03:00 JST' },
  { value: 'realtime', label: 'リアルタイム (Enterprise)' },
]

function ApiTab() {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const [pixelId, setPixelId] = useState('RKT-PX-88412-A1')
  const [bqExport, setBqExport] = useState('daily')
  const [copied, setCopied] = useState(false)
  const [saving, setSaving] = useState(false)

  function handleCopyPixel() {
    navigator.clipboard?.writeText(pixelId)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleSave() {
    setSaving(true)
    setTimeout(() => { setSaving(false); showToast('API・連携設定を保存しました', 'success') }, 700)
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="トラッキングピクセル">
        <FieldRow label={tl.settings.pixelId}>
          <div className="relative">
            <input
              value={pixelId}
              onChange={(e) => setPixelId(e.target.value)}
              className={cn(inputBase, 'pr-10')}
              style={inputStyle()}
            />
            <button
              onClick={handleCopyPixel}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded transition-colors"
              style={{ color: 'var(--text-muted)' }}
            >
              {copied ? <Check size={13} style={{ color: 'var(--positive)' }} /> : <Copy size={13} />}
            </button>
          </div>
        </FieldRow>

        {/* Conversion tag live status */}
        <div
          className="flex items-center justify-between px-4 py-3 rounded-lg"
          style={{ background: 'var(--surface-3)', border: '1px solid var(--border-subtle)' }}
        >
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px]" style={{ color: 'var(--text-primary)' }}>
              {tl.settings.conversionTag}
            </span>
            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>ページへの設置ステータス</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ background: 'var(--positive)' }}
            />
            <span className="text-[12px] font-semibold" style={{ color: 'var(--positive)' }}>
              {tl.settings.conversionTagOk}
            </span>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="BigQuery エクスポート">
        <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          レポートデータを BigQuery データセットへ定期エクスポートします。詳細スキーマは API ドキュメントをご参照ください。
        </p>
        <FieldRow label={tl.settings.bqExport}>
          <div className="relative">
            <select
              value={bqExport}
              onChange={(e) => setBqExport(e.target.value)}
              className={cn(inputBase, 'appearance-none pr-7 cursor-pointer')}
              style={inputStyle()}
            >
              {BQ_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </FieldRow>
        {bqExport !== 'none' && (
          <div
            className="px-4 py-3 rounded-lg text-[12px]"
            style={{ background: 'rgba(56,142,210,0.05)', border: '1px solid rgba(56,142,210,0.2)', color: 'var(--info)' }}
          >
            データセット:{' '}
            <span className="font-mono font-semibold">rakuten_prmm_{merchants.sano.id}</span>
          </div>
        )}
      </SectionCard>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="h-9 px-5 rounded-lg text-[13px] font-semibold text-white transition-all disabled:opacity-60 inline-flex items-center gap-2"
          style={{ background: 'var(--brand)' }}
        >
          <Save size={14} />
          {saving ? tl.settings.saving : tl.settings.save}
        </button>
      </div>
    </div>
  )
}

// ── Appearance tab ────────────────────────────────────────────────────────────

type ThemeOption = { value: Theme | 'system'; Icon: typeof Moon; labelKey: 'dark' | 'light' | 'system' }
const THEME_OPTIONS: ThemeOption[] = [
  { value: 'dark',   Icon: Moon,    labelKey: 'dark'   },
  { value: 'light',  Icon: Sun,     labelKey: 'light'  },
  { value: 'system', Icon: Monitor, labelKey: 'system' },
]

type LangOption = { value: Language; flag: string; nativeName: string }
const LANG_OPTIONS: LangOption[] = [
  { value: 'ja', flag: '🇯🇵', nativeName: '日本語' },
  { value: 'en', flag: '🇬🇧', nativeName: 'English' },
]

type DensityOption = { value: string; Icon: typeof AlignJustify; label: string }
const DENSITY_OPTIONS: DensityOption[] = [
  { value: 'compact',     Icon: AlignLeft,    label: 'コンパクト'  },
  { value: 'default',     Icon: AlignCenter,  label: 'デフォルト'  },
  { value: 'comfortable', Icon: AlignJustify, label: 'ゆとり'      },
]

// Mini theme swatch previews
function ThemeSwatch({ value }: { value: Theme | 'system' }) {
  if (value === 'dark') {
    return (
      <div className="w-full h-8 rounded-md overflow-hidden flex" style={{ border: '1px solid var(--border-subtle)' }}>
        <div className="flex-1" style={{ background: '#16181f' }} />
        <div className="flex-1" style={{ background: '#1e2130' }} />
      </div>
    )
  }
  if (value === 'light') {
    return (
      <div className="w-full h-8 rounded-md overflow-hidden flex" style={{ border: '1px solid var(--border-subtle)' }}>
        <div className="flex-1" style={{ background: '#f5f5f7' }} />
        <div className="flex-1" style={{ background: '#ffffff' }} />
      </div>
    )
  }
  // system — half/half
  return (
    <div className="w-full h-8 rounded-md overflow-hidden flex" style={{ border: '1px solid var(--border-subtle)' }}>
      <div className="flex-1" style={{ background: '#16181f' }} />
      <div className="flex-1" style={{ background: '#f5f5f7' }} />
    </div>
  )
}

function AppearanceTab() {
  const { theme, setTheme, language, setLanguage } = useAppStore()
  const tl = t(language)
  const [density, setDensity] = useState('default')
  const [activeTheme, setActiveTheme] = useState<Theme | 'system'>(theme)

  function handleTheme(val: Theme | 'system') {
    setActiveTheme(val)
    if (val === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setTheme(prefersDark ? 'dark' : 'light')
    } else {
      setTheme(val)
    }
  }

  // Option card style
  function optionCardStyle(selected: boolean, accentVar = '--brand'): React.CSSProperties {
    return {
      background: selected ? `rgba(191,0,0,0.06)` : 'var(--surface-3)',
      border: selected
        ? `1px solid var(${accentVar})`
        : '1px solid var(--border-subtle)',
      cursor: 'pointer',
      transition: 'all 0.15s',
      position: 'relative',
    }
  }

  return (
    <div className="flex flex-col gap-5">

      {/* ── Theme section ── */}
      <SectionCard title={tl.settings.appearance}>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            {tl.settings.theme}
          </p>
          <div className="grid grid-cols-3 gap-3">
            {THEME_OPTIONS.map(({ value, Icon, labelKey }) => {
              const selected = activeTheme === value
              return (
                <button
                  key={value}
                  onClick={() => handleTheme(value)}
                  className="rounded-xl p-4 flex flex-col gap-2 text-left"
                  style={optionCardStyle(selected)}
                >
                  {/* Check icon top-right */}
                  {selected && (
                    <span
                      className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ background: 'var(--brand)' }}
                    >
                      <Check size={9} color="white" strokeWidth={3} />
                    </span>
                  )}
                  <ThemeSwatch value={value} />
                  <div className="flex items-center gap-1.5 mt-1">
                    <Icon
                      size={13}
                      style={{ color: selected ? 'var(--brand)' : 'var(--text-muted)' }}
                    />
                    <span
                      className="text-[12px] font-medium"
                      style={{ color: selected ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                    >
                      {tl.settings[labelKey]}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 -20px' }} />

        {/* ── Language section ── */}
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            {tl.settings.language}
          </p>
          <div className="grid grid-cols-2 gap-3">
            {LANG_OPTIONS.map(({ value, flag, nativeName }) => {
              const selected = language === value
              return (
                <button
                  key={value}
                  onClick={() => setLanguage(value)}
                  className="rounded-xl p-4 flex items-center gap-3 text-left relative"
                  style={optionCardStyle(selected)}
                >
                  {selected && (
                    <span
                      className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ background: 'var(--brand)' }}
                    >
                      <Check size={9} color="white" strokeWidth={3} />
                    </span>
                  )}
                  <span className="text-[22px] leading-none">{flag}</span>
                  <div className="flex flex-col gap-0.5">
                    <span
                      className="text-[13px] font-semibold"
                      style={{ color: selected ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                    >
                      {nativeName}
                    </span>
                    <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {value === 'ja' ? 'Japanese' : 'English'}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--border-subtle)', margin: '0 -20px' }} />

        {/* ── Density section ── */}
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--text-muted)' }}>
            表示密度
          </p>
          <div className="grid grid-cols-3 gap-3">
            {DENSITY_OPTIONS.map(({ value, Icon, label }) => {
              const selected = density === value
              return (
                <button
                  key={value}
                  onClick={() => setDensity(value)}
                  className="rounded-xl p-4 flex flex-col items-center gap-2 text-center relative"
                  style={optionCardStyle(selected)}
                >
                  {selected && (
                    <span
                      className="absolute top-2.5 right-2.5 w-4 h-4 rounded-full flex items-center justify-center"
                      style={{ background: 'var(--brand)' }}
                    >
                      <Check size={9} color="white" strokeWidth={3} />
                    </span>
                  )}
                  <Icon
                    size={18}
                    style={{ color: selected ? 'var(--brand)' : 'var(--text-muted)' }}
                  />
                  <span
                    className="text-[12px] font-medium"
                    style={{ color: selected ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                  >
                    {label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [activeTab, setActiveTab] = useState('account')

  const TABS = [
    { value: 'account',      label: tl.settings.account },
    { value: 'team',         label: tl.settings.team },
    { value: 'notifications',label: tl.settings.notifications },
    { value: 'api',          label: tl.settings.api },
    { value: 'appearance',   label: tl.settings.appearance },
  ]

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div>
        <h1
          className="text-[22px] font-semibold tracking-tight"
          style={{ fontFamily: 'Lexend, sans-serif', color: 'var(--text-primary)' }}
        >
          {tl.settings.title}
        </h1>
        <p className="text-[12px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
          {tl.settings.subtitle}
        </p>
      </div>

      <Tabs.Root
        value={activeTab}
        onValueChange={setActiveTab}
        className="flex flex-col gap-5"
      >
        {/* Tab list */}
        <Tabs.List
          className="flex items-end gap-0 overflow-x-auto"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          {TABS.map((tab) => (
            <Tabs.Trigger
              key={tab.value}
              value={tab.value}
              className={tabTriggerCls(activeTab === tab.value)}
              style={
                activeTab === tab.value
                  ? { borderBottomColor: 'var(--brand)', color: 'var(--text-primary)' }
                  : { borderBottomColor: 'transparent', color: 'var(--text-muted)' }
              }
            >
              {tab.label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>

        <Tabs.Content value="account"       forceMount className={activeTab !== 'account'       ? 'hidden' : ''}><AccountTab /></Tabs.Content>
        <Tabs.Content value="team"          forceMount className={activeTab !== 'team'          ? 'hidden' : ''}><TeamTab /></Tabs.Content>
        <Tabs.Content value="notifications" forceMount className={activeTab !== 'notifications' ? 'hidden' : ''}><NotificationsTab /></Tabs.Content>
        <Tabs.Content value="api"           forceMount className={activeTab !== 'api'           ? 'hidden' : ''}><ApiTab /></Tabs.Content>
        <Tabs.Content value="appearance"    forceMount className={activeTab !== 'appearance'    ? 'hidden' : ''}><AppearanceTab /></Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
