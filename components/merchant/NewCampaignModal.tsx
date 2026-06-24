'use client'

import { useState, useCallback, useId } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as Switch from '@radix-ui/react-switch'
import {
  X, Zap, Megaphone, ShoppingCart, CheckCircle2,
  ChevronLeft, ChevronRight, Sparkles, Settings2,
  Hand, ChevronDown, ChevronUp, AlertTriangle,
} from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import type { Campaign, ProductGroup, SubProductConfig, SubProductType } from '@/lib/types'
import { cn, groupLabel } from '@/lib/utils'

// ── Demo data ─────────────────────────────────────────────────────────────────
const DEMO_PRODUCTS = [
  { s: 'PRD-001', n: 'ウールニットセーター ネイビー M', p: 8900 },
  { s: 'PRD-002', n: 'カシミヤブレンドセーター グレー L', p: 14800 },
  { s: 'PRD-003', n: 'ケーブルニットカーディガン ベージュ', p: 11200 },
  { s: 'PRD-004', n: 'アルパカウールコート チャコール', p: 32000 },
  { s: 'PRD-005', n: 'メリノウールタートルネック ホワイト', p: 9600 },
  { s: 'PRD-006', n: 'カシミヤニット帽子 ブラック', p: 4200 },
  { s: 'PRD-007', n: 'ウールマフラー チェック柄', p: 3800 },
  { s: 'PRD-008', n: 'アルパカブランケット ナチュラル', p: 18500 },
  { s: 'PRD-009', n: 'リブニットスカート カーキ M', p: 7200 },
  { s: 'PRD-010', n: 'オーバーサイズニットプルオーバー オートミール', p: 12400 },
  { s: 'PRD-011', n: 'ウール混ストレートパンツ ネイビー', p: 13600 },
  { s: 'PRD-012', n: 'カシミヤタッチ手袋 ダークブラウン', p: 5600 },
  { s: 'PRD-013', n: 'メリノウールソックス 3足セット', p: 2800 },
  { s: 'PRD-014', n: 'ニットワンピース バーガンディ M', p: 16800 },
  { s: 'PRD-015', n: 'クルーネックニット ライトブルー S', p: 8400 },
  { s: 'PRD-016', n: 'ウールフーディー オリーブ L', p: 14200 },
  { s: 'PRD-017', n: 'カシミヤブレンドストール グレージュ', p: 9800 },
  { s: 'PRD-018', n: 'リブニットカーディガン テラコッタ', p: 10400 },
  { s: 'PRD-019', n: 'オーバーコート キャメル', p: 48000 },
  { s: 'PRD-020', n: 'アンゴラブレンドニット ピンク S', p: 11600 },
]

const DEMO_KEYWORDS = [
  { id: 'KW-001', t: 'ウール セーター', m: 'broad', b: 38 },
  { id: 'KW-002', t: 'ニット カーディガン レディース', m: 'phrase', b: 42 },
  { id: 'KW-003', t: 'カシミヤ ニット', m: 'broad', b: 65 },
  { id: 'KW-004', t: '冬 セーター 通販', m: 'phrase', b: 35 },
  { id: 'KW-005', t: 'アルパカ コート', m: 'exact', b: 55 },
  { id: 'KW-006', t: 'ウール コート レディース', m: 'broad', b: 48 },
  { id: 'KW-007', t: 'ニット ワンピース 冬', m: 'phrase', b: 44 },
  { id: 'KW-008', t: 'メリノウール セーター', m: 'exact', b: 72 },
  { id: 'KW-009', t: '楽天 ニット アウター', m: 'phrase', b: 39 },
  { id: 'KW-010', t: 'カーディガン 秋冬 レディース', m: 'broad', b: 36 },
]

// ── Types ─────────────────────────────────────────────────────────────────────
type CampaignMode = 'auto' | 'semi' | 'manual'

interface FormState {
  group: ProductGroup | null
  name: string
  dailyBudget: string
  totalBudget: string
  startDate: string
  endDate: string
  mode: CampaignMode | null
  semiRppKw: boolean
  semiRppBid: boolean
  semiRppCopy: boolean
  semiRppProd: boolean
  semiBta: boolean
  semiIta: boolean
  semiBtaGenre: boolean
  semiCa: boolean
  semiCpa: boolean
  semiPmaxAssets: boolean
  semiPsoCreative: boolean
  gadsAccount: string
  gmcId: string
  pmaxRoas: string
  metaAccount: string
  metaPixel: string
  metaCatalog: string
  psoExistingCap: string
  manualTypes: Set<SubProductType>
}

const INITIAL: FormState = {
  group: null,
  name: '',
  dailyBudget: '14300',
  totalBudget: '200000',
  startDate: '2026-07-01',
  endDate: '2026-07-31',
  mode: null,
  semiRppKw: true,
  semiRppBid: true,
  semiRppCopy: true,
  semiRppProd: true,
  semiBta: true,
  semiIta: true,
  semiBtaGenre: true,
  semiCa: true,
  semiCpa: true,
  semiPmaxAssets: true,
  semiPsoCreative: true,
  gadsAccount: 'GAds-772-340-5891',
  gmcId: 'GMC-884120042',
  pmaxRoas: '2.9',
  metaAccount: 'act_1208844720',
  metaPixel: 'PX-4481209300',
  metaCatalog: 'CAT-990127744',
  psoExistingCap: '30',
  manualTypes: new Set(['RPP', 'BTA', 'ITA', 'BTA_GENRE', 'CA', 'CPA', 'RPP_EXP_PMAX', 'TDA_EXP_PSO']),
}

// ── Sub-components ────────────────────────────────────────────────────────────

function ToggleRow({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-[var(--text-secondary)]">{label}</span>
      <div className="flex items-center gap-2">
        <Switch.Root
          id={id}
          checked={checked}
          onCheckedChange={onChange}
          className={cn('w-8 h-[18px] rounded-full transition-colors outline-none cursor-pointer', checked ? 'bg-[var(--brand)]' : 'bg-[var(--surface-hover)] border border-[var(--border-default)]')}
        >
          <Switch.Thumb className={cn('block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[18px]' : 'translate-x-0.5')} />
        </Switch.Root>
        <span className={cn('text-[10px] font-semibold w-14', checked ? 'text-[var(--positive)]' : 'text-[var(--text-muted)]')}>
          {checked ? 'Auto ON' : 'Auto OFF'}
        </span>
      </div>
    </div>
  )
}

function AccordionSection({ icon, title, badge, badgeColor, defaultOpen = false, children }: { icon: string; title: string; badge?: string; badgeColor?: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-[var(--border-subtle)] rounded-xl overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[var(--surface-hover)] transition-colors" style={{ background: 'var(--surface-3)' }}>
        <div className="flex items-center gap-2">
          <span>{icon}</span>
          <span className="text-sm font-semibold text-[var(--text-primary)]">{title}</span>
          {badge && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ background: `${badgeColor}20`, color: badgeColor, border: `1px solid ${badgeColor}40` }}>{badge}</span>}
        </div>
        {open ? <ChevronUp size={14} className="text-[var(--text-muted)]" /> : <ChevronDown size={14} className="text-[var(--text-muted)]" />}
      </button>
      {open && <div className="px-4 pb-4 pt-3 space-y-3" style={{ background: 'var(--surface-2)' }}>{children}</div>}
    </div>
  )
}

function AutoBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-positive/10 text-[var(--positive)] border border-positive/30">
      <Sparkles size={9} />AI Auto
    </span>
  )
}

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 p-3 rounded-xl border text-xs" style={{ background: 'var(--info-bg)', borderColor: 'rgba(37,99,235,0.3)', color: 'var(--text-secondary)' }}>
      <span className="shrink-0 mt-0.5 text-[var(--info)]">ℹ</span>
      <span>{children}</span>
    </div>
  )
}

function WarnBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 p-3 rounded-xl border text-xs" style={{ background: 'var(--warning-bg)', borderColor: 'rgba(217,119,6,0.3)', color: 'var(--warning)' }}>
      <AlertTriangle size={12} className="shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  )
}

function FieldRow({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="block text-xs text-[var(--text-secondary)] mb-1">{label}</label>
      {children}
      {hint && <p className="text-[10px] text-[var(--text-muted)] mt-1">{hint}</p>}
    </div>
  )
}

function ReadonlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-xs text-[var(--text-secondary)] mb-1">{label}</label>
      <div className="input-base text-xs h-8 flex items-center opacity-60 bg-[var(--surface-3)] select-all font-mono">{value}</div>
    </div>
  )
}

function AutoSummaryCard({ icon, code, name, budget, bid, note }: { icon: string; code: string; name: string; budget: string; bid: string; note: string }) {
  return (
    <div className="p-3 rounded-xl border space-y-2" style={{ background: 'var(--surface-3)', borderColor: 'var(--border-subtle)' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-lg">{icon}</span>
          <span className="text-sm font-bold text-[var(--text-primary)]">{code}</span>
        </div>
        <AutoBadge />
      </div>
      <div className="text-[10px] text-[var(--text-muted)]">{name}</div>
      <div className="grid grid-cols-2 gap-1 text-[10px]">
        <div><span className="text-[var(--text-muted)]">Budget </span><span className="font-semibold text-[var(--text-primary)]">{budget}</span></div>
        <div><span className="text-[var(--text-muted)]">Bid </span><span className="font-semibold text-[var(--text-primary)]">{bid}</span></div>
      </div>
      <div className="text-[10px] text-[var(--text-muted)] border-t pt-1.5" style={{ borderColor: 'var(--border-subtle)' }}>{note}</div>
    </div>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
interface NewCampaignModalProps {
  open: boolean
  onClose: () => void
}

export default function NewCampaignModal({ open, onClose }: NewCampaignModalProps) {
  const { currentMerchant, addCampaign, showToast, language } = useAppStore()
  const tl = t(language)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormState>(INITIAL)
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  const uid = useId()

  const sf = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const TOTAL_STEPS = 5

  const validate = useCallback((): boolean => {
    const e: Record<string, string> = {}
    if (step === 1 && !form.group) e.group = 'グループを選択してください'
    if (step === 2) {
      if (!form.name.trim()) e.name = 'キャンペーン名を入力してください'
      if (!form.dailyBudget || Number(form.dailyBudget) < 500) e.dailyBudget = '¥500以上の予算が必要です'
    }
    if (step === 3 && !form.mode) e.mode = 'モードを選択してください'
    setErrors(e)
    return Object.keys(e).length === 0
  }, [step, form])

  const handleNext = () => { if (validate()) setStep((s) => Math.min(s + 1, TOTAL_STEPS)) }
  const handleBack = () => setStep((s) => Math.max(s - 1, 1))

  const toggleManualType = (type: SubProductType) => {
    setForm((f) => {
      const s = new Set(f.manualTypes)
      s.has(type) ? s.delete(type) : s.add(type)
      return { ...f, manualTypes: s }
    })
  }

  function buildSubProducts(): SubProductConfig[] {
    if (!form.group || !form.mode) return []
    const base = (type: SubProductType, auto: boolean): SubProductConfig => ({ type, autoManaged: auto, status: 'pending' })
    if (form.group === 'direct') {
      if (form.mode === 'auto') return [
        base('RPP', true), base('BTA', true), base('ITA', true), base('BTA_GENRE', true),
        base('CA', true), base('CPA', true),
        { type: 'RPP_EXP_PMAX', autoManaged: true, googleAdsAccount: form.gadsAccount, merchantCenterId: form.gmcId, targetRoas: Number(form.pmaxRoas), status: 'pending' },
        { type: 'TDA_EXP_PSO', autoManaged: true, metaAdAccount: form.metaAccount, metaPixelId: form.metaPixel, metaCatalogId: form.metaCatalog, status: 'pending' },
      ]
      if (form.mode === 'semi') return [
        base('RPP', form.semiRppKw && form.semiRppBid && form.semiRppCopy && form.semiRppProd),
        base('BTA', form.semiBta), base('ITA', form.semiIta), base('BTA_GENRE', form.semiBtaGenre),
        base('CA', form.semiCa), base('CPA', form.semiCpa),
        { type: 'RPP_EXP_PMAX', autoManaged: form.semiPmaxAssets, googleAdsAccount: form.gadsAccount, merchantCenterId: form.gmcId, targetRoas: Number(form.pmaxRoas), status: 'pending' },
        { type: 'TDA_EXP_PSO', autoManaged: form.semiPsoCreative, metaAdAccount: form.metaAccount, metaPixelId: form.metaPixel, metaCatalogId: form.metaCatalog, status: 'pending' },
      ]
      return Array.from(form.manualTypes).map((t) => base(t, false))
    }
    if (form.group === 'awareness') {
      if (form.mode === 'auto') return [base('TDA', true), base('TDA_KW', true), { type: 'TDA_EXP_PSO', autoManaged: true, metaAdAccount: form.metaAccount, metaPixelId: form.metaPixel, metaCatalogId: form.metaCatalog, status: 'pending' }]
      if (form.mode === 'semi') return [base('TDA', form.semiBta), base('TDA_KW', form.semiIta), { type: 'TDA_EXP_PSO', autoManaged: form.semiPsoCreative, metaAdAccount: form.metaAccount, metaPixelId: form.metaPixel, metaCatalogId: form.metaCatalog, status: 'pending' }]
      return Array.from(form.manualTypes).filter((x) => ['TDA', 'TDA_KW', 'TDA_EXP_PSO'].includes(x)).map((t) => base(t, false))
    }
    if (form.mode === 'auto') return [base('CPD', true)]
    if (form.mode === 'semi') return [base('CPD', form.semiBta)]
    return form.manualTypes.has('CPD') ? [base('CPD', false)] : []
  }

  const handleSubmit = () => {
    if (!form.group || !form.mode) return
    const budget = Number(form.dailyBudget)
    const subProducts = buildSubProducts()
    const newCampaign: Campaign = {
      id: `cmp_${Date.now().toString().slice(-6)}`,
      merchantId: currentMerchant.id,
      name: form.name,
      productGroup: form.group,
      status: 'review',
      channel: subProducts.map((s) => s.type).join('+'),
      mode: form.mode,
      dailyBudget: budget,
      totalBudget: Number(form.totalBudget) || budget * 30,
      startDate: form.startDate,
      endDate: form.endDate,
      spend7d: 0, impressions7d: 0, clicks7d: 0, orders7d: 0,
      roas7d: null, reach7d: 0, ctr7d: 0, cpc7d: 0,
      bidStrategy: form.mode === 'auto' ? 'AI Managed' : 'Target ROAS',
      subProducts,
      extensions: form.group === 'direct' ? ['google', 'meta'] : form.group === 'awareness' ? ['meta'] : [],
      createdAt: new Date().toISOString().slice(0, 10),
    }
    addCampaign(newCampaign)
    showToast('キャンペーンを送信しました。25分以内に有効化されます。', 'success')
    handleClose()
  }

  const handleClose = () => { setStep(1); setForm(INITIAL); setErrors({}); onClose() }

  const budget = Number(form.dailyBudget || 14300)

  // ── Step indicator ────────────────────────────────────────────────────────
  const STEP_LABELS = ['グループ', '基本設定', 'モード', '設定', '確認・送信']
  const StepIndicator = () => (
    <div className="flex items-center justify-center gap-0 px-6 py-4 border-b border-[var(--border-subtle)]">
      {STEP_LABELS.map((label, i) => {
        const n = i + 1
        const done = step > n
        const active = step === n
        return (
          <div key={n} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div className={cn('w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors', done && 'bg-[var(--brand)] text-white', active && 'bg-[var(--brand)]/20 border-2 border-[var(--brand)] text-[var(--brand)]', !done && !active && 'bg-[var(--surface-3)] text-[var(--text-muted)]')}>
                {done ? <CheckCircle2 size={14} /> : n}
              </div>
              <span className={cn('text-[10px] whitespace-nowrap', active ? 'text-[var(--brand)] font-medium' : 'text-[var(--text-muted)]')}>{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && <div className={cn('w-8 h-px mx-1 mb-5', step > n ? 'bg-[var(--brand)]' : 'bg-[var(--border-subtle)]')} />}
          </div>
        )
      })}
    </div>
  )

  // ── Step 1 ────────────────────────────────────────────────────────────────
  const renderStep1 = () => (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-secondary)] mb-4">キャンペーンの製品グループを選択してください</p>
      {[
        { group: 'event' as ProductGroup, num: '①', title: 'Event', desc: 'ブランドイベント・スポンサーシップ・特別在庫。楽天スーパーSALEなど。', color: 'var(--event)', sub: ['CPD'] },
        { group: 'awareness' as ProductGroup, num: '②', title: 'Awareness', desc: 'インタレスト・ディスプレイ。楽天外部チャネルで新規ユーザーへリーチ。', color: 'var(--awareness)', sub: ['TDA', 'TDA-KW', 'TDA-EXP (PSO)'] },
        { group: 'direct' as ProductGroup, num: '③', title: 'Direct Response', desc: '売上・コンバージョン促進。検索・リターゲティング・クーポン・CPA・外部拡張。', color: 'var(--direct)', sub: ['RPP', 'BTA', 'ITA', 'CA', 'CPA', 'RPP-EXP (P-Max)', 'TDA-EXP (PSO)'] },
      ].map(({ group, num, title, desc, color, sub }) => {
        const active = form.group === group
        return (
          <button key={group} onClick={() => sf('group', group)} className={cn('w-full text-left flex items-start gap-4 p-4 rounded-xl border-2 transition-all', active ? '' : 'border-[var(--border-subtle)] hover:border-[var(--border-default)] bg-[var(--surface-3)] hover:bg-[var(--surface-hover)]')} style={active ? { borderColor: color, background: `${color}10` } : undefined}>
            <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xl font-bold border" style={{ background: `${color}15`, borderColor: `${color}30`, color }}>
              {num}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-semibold block mb-1" style={active ? { color } : { color: 'var(--text-primary)' }}>{title}</span>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-2">{desc}</p>
              <div className="flex flex-wrap gap-1">
                {sub.map((s) => <span key={s} className="text-[10px] px-1.5 py-0.5 rounded font-semibold" style={{ background: `${color}15`, color, border: `1px solid ${color}25` }}>{s}</span>)}
              </div>
            </div>
            <div className="shrink-0 w-4 h-4 rounded-full border-2 mt-1 flex items-center justify-center" style={active ? { borderColor: 'var(--brand)', background: 'var(--brand)' } : { borderColor: 'var(--border-default)' }}>
              {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
            </div>
          </button>
        )
      })}
      {errors.group && <p className="text-xs text-[var(--negative)]">{errors.group}</p>}
    </div>
  )

  // ── Step 2 ────────────────────────────────────────────────────────────────
  const renderStep2 = () => (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">キャンペーン名 <span className="text-[var(--negative)]">*</span></label>
        <input value={form.name} onChange={(e) => sf('name', e.target.value)} placeholder="例: 夏糸コレクション2026" className={cn('input-base text-sm', errors.name && 'border-[var(--negative)]')} />
        {errors.name && <p className="text-xs text-[var(--negative)] mt-1">{errors.name}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">1日予算 (¥) <span className="text-[var(--negative)]">*</span></label>
          <input type="number" value={form.dailyBudget} onChange={(e) => sf('dailyBudget', e.target.value)} min={500} className={cn('input-base text-sm', errors.dailyBudget && 'border-[var(--negative)]')} />
          {errors.dailyBudget && <p className="text-xs text-[var(--negative)] mt-1">{errors.dailyBudget}</p>}
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">月推計</label>
          <div className="input-base text-sm flex items-center opacity-60 font-mono">¥{(Number(form.dailyBudget || 0) * 30).toLocaleString()}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">総予算 (¥)</label>
          <input type="number" value={form.totalBudget} onChange={(e) => sf('totalBudget', e.target.value)} className="input-base text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">目的</label>
          <select className="select-base text-sm">
            {form.group === 'event' ? <><option>ブランド認知</option><option>イベントトラフィック</option></> : form.group === 'awareness' ? <><option>リーチ最大化</option><option>新規顧客獲得</option></> : <><option>売上促進</option><option>ROAS最大化</option><option>新規顧客獲得</option></>}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">開始日 <span className="text-[var(--negative)]">*</span></label>
          <input type="date" value={form.startDate} onChange={(e) => sf('startDate', e.target.value)} className="input-base text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">終了日</label>
          <input type="date" value={form.endDate} onChange={(e) => sf('endDate', e.target.value)} min={form.startDate} className="input-base text-sm" />
        </div>
      </div>
    </div>
  )

  // ── Step 3 ────────────────────────────────────────────────────────────────
  const renderStep3 = () => {
    const isDir = form.group === 'direct'
    const modes = [
      { mode: 'auto' as CampaignMode, icon: Zap, label: 'Auto — 完全自動', desc: 'PRMM AIが全サブキャンペーンを自動作成・管理。目標と予算を設定するだけ。', color: '#2E6BE6', features: ['AIが全サブキャンペーンを作成', 'キーワード・入札・クリエイティブ自動最適化', 'AI予算配分推奨', isDir ? 'RPP, BTA, ITA, BTA Genre, CA, CPA, P-Max, PSO対応' : ''].filter(Boolean) },
      { mode: 'semi' as CampaignMode, icon: Settings2, label: 'Semi-Auto — AI補助制御', desc: 'セクションごとにAutoトグルを個別設定。ON=AI管理、OFF=手動。', color: '#C49318', features: ['セクションごとのAutoトグル', 'RPP: Keywords/入札/AdCopy/商品を個別制御', 'P-Max・PSO必須フィールドは常時表示', isDir ? '8種類すべてに対応' : ''].filter(Boolean) },
      { mode: 'manual' as CampaignMode, icon: Hand, label: 'Manual — 完全手動', desc: '全フィールドを自分で設定。AI補助なし。', color: '#6B7280', features: ['全フィールド空欄・手動入力', '自動変更・AIオーバーライドなし', 'キーワードごとの入札制御'] },
    ]
    return (
      <div className="space-y-3">
        <p className="text-sm text-[var(--text-secondary)] mb-2">管理モードを選択してください</p>
        {modes.map(({ mode, icon: Icon, label, desc, features, color }) => {
          const active = form.mode === mode
          return (
            <button key={mode} onClick={() => sf('mode', mode)} className="w-full text-left flex flex-col gap-3 p-4 rounded-xl border-2 transition-all" style={active ? { borderColor: color, background: `${color}10` } : { borderColor: 'var(--border-subtle)', background: 'var(--surface-3)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center border" style={{ background: `${color}15`, borderColor: `${color}30` }}>
                  <Icon size={16} style={{ color }} />
                </div>
                <span className="text-sm font-semibold" style={active ? { color } : { color: 'var(--text-primary)' }}>{label}</span>
                {active && <CheckCircle2 size={14} style={{ color }} className="ml-auto" />}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{desc}</p>
              <ul className="space-y-1">
                {features.map((f) => <li key={f} className="flex items-start gap-1.5 text-[11px] text-[var(--text-muted)]"><span style={{ color }} className="shrink-0">•</span>{f}</li>)}
              </ul>
            </button>
          )
        })}
        {errors.mode && <p className="text-xs text-[var(--negative)]">{errors.mode}</p>}
      </div>
    )
  }

  // ── Step 4 ────────────────────────────────────────────────────────────────
  const renderAutoSetup = () => {
    const isDir = form.group === 'direct'
    const isAw = form.group === 'awareness'
    const cards = isDir ? [
      { icon: '🔍', code: 'RPP', name: 'Rakuten Search Ads', budget: `¥${Math.round(budget * 0.28).toLocaleString()}/日`, bid: 'Target ROAS 3.0×', note: 'AI 50キーワード自動選定' },
      { icon: '📺', code: 'BTA', name: 'Banner Targeting Ads', budget: `¥${Math.round(budget * 0.12).toLocaleString()}/日`, bid: 'Max Clicks', note: '楽天ホームページ・カテゴリ' },
      { icon: '🎯', code: 'ITA', name: 'Interest Targeting Ads', budget: `¥${Math.round(budget * 0.10).toLocaleString()}/日`, bid: 'Max Impressions', note: 'ファッション・アパレル' },
      { icon: '🎭', code: 'BTA Genre', name: 'Genre Banner', budget: `¥${Math.round(budget * 0.08).toLocaleString()}/日`, bid: 'CPM', note: 'アパレルジャンルページ' },
      { icon: '🎫', code: 'CA', name: 'Coupon Ads', budget: `¥${Math.round(budget * 0.08).toLocaleString()}/日`, bid: 'CPC', note: '新規会員セグメント' },
      { icon: '🎯', code: 'CPA', name: 'Cost Per Acquisition', budget: `¥${Math.round(budget * 30 * 0.15).toLocaleString()} total`, bid: 'Target CPA ¥2,800', note: '全商品対象' },
      { icon: '🌐', code: 'RPP-EXP', name: 'Google P-Max', budget: `¥${Math.round(budget * 0.22).toLocaleString()}/日`, bid: 'ROAS 2.9×', note: 'GMCフィード+AIアセット' },
      { icon: '📘', code: 'TDA-EXP', name: 'Meta Advantage+ Shopping', budget: `¥${Math.round(budget * 0.12).toLocaleString()}/日`, bid: 'Purchase conv.', note: 'Advantage+ Audience' },
    ] : isAw ? [
      { icon: '📺', code: 'TDA', name: 'TDA Display', budget: `¥${Math.round(budget * 0.55).toLocaleString()}/日`, bid: 'Max Reach', note: 'ファッションセグメント' },
      { icon: '🔑', code: 'TDA-KW', name: 'TDA Keyword', budget: `¥${Math.round(budget * 0.20).toLocaleString()}/日`, bid: 'Max Clicks', note: 'AIキーワード自動選定' },
      { icon: '📘', code: 'TDA-EXP', name: 'Meta Advantage+', budget: `¥${Math.round(budget * 0.25).toLocaleString()}/日`, bid: 'Purchase conv.', note: 'Advantage+ Audience' },
    ] : [
      { icon: '🎪', code: 'CPD', name: 'Cost Per Display', budget: `¥${budget.toLocaleString()}/日`, bid: 'CPM Sponsorship', note: 'スーパーSALEイベント' },
    ]
    return (
      <div className="space-y-4">
        <div className="flex items-start gap-2 p-3 rounded-xl border text-xs" style={{ background: 'var(--positive-bg)', borderColor: 'rgba(22,163,74,0.3)', color: 'var(--text-secondary)' }}>
          <Sparkles size={13} className="text-[var(--positive)] shrink-0 mt-0.5" />
          <span><strong className="text-[var(--positive)]">Auto モード:</strong> AIが以下の予算配分でキャンペーンを自動作成します。</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {cards.map((c) => <AutoSummaryCard key={c.code} {...c} />)}
        </div>
      </div>
    )
  }

  const renderSemiSetup = () => {
    const isDir = form.group === 'direct'
    const isAw = form.group === 'awareness'
    return (
      <div className="space-y-3">
        <InfoBox>Semi-Auto: Autoトグル ON = AI管理、OFF = 手動入力。P-Max・PSO必須フィールドは常時表示。</InfoBox>

        {isDir && (
          <AccordionSection icon="🔍" title="RPP" badge="Rakuten Search Ads" badgeColor="var(--direct)" defaultOpen>
            <div className="grid grid-cols-2 gap-3">
              <ToggleRow id="rpp-kw" label="🔑 Keywords" checked={form.semiRppKw} onChange={(v) => sf('semiRppKw', v)} />
              <ToggleRow id="rpp-bid" label="💹 Bid Strategy" checked={form.semiRppBid} onChange={(v) => sf('semiRppBid', v)} />
              <ToggleRow id="rpp-copy" label="✏️ Ad Copy" checked={form.semiRppCopy} onChange={(v) => sf('semiRppCopy', v)} />
              <ToggleRow id="rpp-prod" label="📦 Products" checked={form.semiRppProd} onChange={(v) => sf('semiRppProd', v)} />
            </div>
            {form.semiRppKw ? <p className="text-[11px] text-[var(--positive)]">🤖 AI が50キーワードを自動選定・管理します</p> : (
              <div className="max-h-40 overflow-y-auto rounded-xl border text-[10px]" style={{ borderColor: 'var(--border-subtle)' }}>
                <table className="w-full"><thead style={{ background: 'var(--surface-3)' }}><tr>{['ID', 'キーワード', 'Match', 'Bid ¥'].map((h) => <th key={h} className="text-left px-2 py-1.5 text-[var(--text-muted)] font-medium border-b" style={{ borderColor: 'var(--border-subtle)' }}>{h}</th>)}</tr></thead>
                  <tbody>{DEMO_KEYWORDS.map((k) => <tr key={k.id} className="border-b last:border-0" style={{ borderColor: 'var(--border-subtle)' }}><td className="px-2 py-1 text-[var(--text-muted)] font-mono">{k.id}</td><td className="px-2 py-1">{k.t}</td><td className="px-2 py-1"><span className="px-1 py-0.5 rounded text-[9px]" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-subtle)' }}>{k.m}</span></td><td className="px-2 py-1"><input type="number" defaultValue={k.b} className="w-14 px-1 py-0.5 rounded text-[10px] font-mono" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }} /></td></tr>)}</tbody>
                </table>
              </div>
            )}
            {!form.semiRppBid && (
              <div className="grid grid-cols-3 gap-2">
                <FieldRow label="Bid Strategy"><select className="select-base text-xs h-8"><option>Enhanced CPC</option><option>Target ROAS</option></select></FieldRow>
                <FieldRow label="Default CPC ¥"><input type="number" placeholder="42" className="input-base text-xs h-8" /></FieldRow>
                <FieldRow label="Target ROAS"><input placeholder="3.0" className="input-base text-xs h-8" /></FieldRow>
              </div>
            )}
            {!form.semiRppProd && (
              <div className="max-h-36 overflow-y-auto space-y-1">
                {DEMO_PRODUCTS.map((p) => (
                  <label key={p.s} className="flex items-center gap-2 text-[11px] cursor-pointer hover:bg-[var(--surface-hover)] px-2 py-1 rounded" style={{ color: 'var(--text-primary)' }}>
                    <input type="checkbox" defaultChecked className="accent-[var(--brand)]" />
                    <span className="font-mono text-[9px] text-[var(--text-muted)]">{p.s}</span>
                    <span className="flex-1 truncate">{p.n}</span>
                    <span className="shrink-0 text-[var(--text-muted)]">¥{p.p.toLocaleString()}</span>
                  </label>
                ))}
              </div>
            )}
          </AccordionSection>
        )}

        {isDir && [
          { id: 'semiBta' as keyof FormState, icon: '📺', title: 'BTA', badge: 'Banner Targeting', color: 'var(--direct)', desc: '楽天ホームページ・カテゴリバナーリターゲティング' },
          { id: 'semiIta' as keyof FormState, icon: '🎯', title: 'ITA', badge: 'Interest Targeting', color: 'var(--direct)', desc: 'インタレスト・行動セグメントのインプレッション広告' },
          { id: 'semiBtaGenre' as keyof FormState, icon: '🎭', title: 'BTA Genre', badge: 'Genre Banner', color: 'var(--direct)', desc: 'アパレルカテゴリページのジャンルバナー' },
          { id: 'semiCa' as keyof FormState, icon: '🎫', title: 'CA', badge: 'Coupon Ads', color: 'var(--direct)', desc: 'クーポン広告。新規会員・カート放棄者ターゲット' },
          { id: 'semiCpa' as keyof FormState, icon: '🎯', title: 'CPA', badge: 'Cost Per Acquisition', color: 'var(--direct)', desc: '成果報酬型。Target CPAにAIが入札最適化' },
        ].map(({ id, icon, title, badge, color, desc }) => (
          <AccordionSection key={id} icon={icon} title={title} badge={badge} badgeColor={color}>
            <ToggleRow id={id} label="AI マスターAuto" checked={form[id] as boolean} onChange={(v) => sf(id, v)} />
            <p className="text-[11px] text-[var(--text-muted)]">{desc}</p>
            {(form[id] as boolean) ? <p className="text-[11px] text-[var(--positive)]">🤖 Auto ON — AIがこのサブキャンペーンを管理します</p> : (
              <div className="grid grid-cols-2 gap-2">
                <FieldRow label="1日予算 (¥)"><input type="number" className="input-base text-xs h-8" /></FieldRow>
                <FieldRow label="入札戦略"><select className="select-base text-xs h-8"><option>AI Recommended</option><option>Max Clicks</option><option>Target ROAS</option></select></FieldRow>
              </div>
            )}
          </AccordionSection>
        ))}

        {isAw && [
          { id: 'semiBta' as keyof FormState, icon: '📺', title: 'TDA', badge: 'TDA Display', color: 'var(--awareness)', desc: '楽天プロパティのディスプレイ広告' },
          { id: 'semiIta' as keyof FormState, icon: '🔑', title: 'TDA-KW', badge: 'TDA Keyword', color: 'var(--awareness)', desc: '楽天検索結果のキーワードターゲティング' },
        ].map(({ id, icon, title, badge, color, desc }) => (
          <AccordionSection key={id} icon={icon} title={title} badge={badge} badgeColor={color}>
            <ToggleRow id={id} label="AI マスターAuto" checked={form[id] as boolean} onChange={(v) => sf(id, v)} />
            <p className="text-[11px] text-[var(--text-muted)]">{desc}</p>
            {(form[id] as boolean) && <p className="text-[11px] text-[var(--positive)]">🤖 Auto ON</p>}
          </AccordionSection>
        ))}

        {form.group === 'event' && (
          <AccordionSection icon="🎪" title="CPD" badge="Cost Per Display" badgeColor="var(--event)" defaultOpen>
            <ToggleRow id="cpd-auto" label="AI マスターAuto" checked={form.semiBta} onChange={(v) => sf('semiBta', v)} />
            {!form.semiBta && (
              <div className="grid grid-cols-2 gap-2">
                <FieldRow label="CPM入札 (¥)"><input type="number" placeholder="500" className="input-base text-xs h-8" /></FieldRow>
                <FieldRow label="プレースメント"><select className="select-base text-xs h-8"><option>Super Sale TOP</option><option>Category Top</option></select></FieldRow>
              </div>
            )}
          </AccordionSection>
        )}

        {(isDir || isAw) && (
          <AccordionSection icon="🌐" title="RPP-EXP (P-Max)" badge="Google Performance Max" badgeColor="#4285F4">
            <InfoBox>P-Maxにキーワードはありません。GoogleのAIがSearch・Shopping・Display・YouTube・Gmailに配信します。</InfoBox>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">必須接続フィールド</p>
            <div className="grid grid-cols-2 gap-2">
              <ReadonlyField label="Google Ads Account ID" value={form.gadsAccount} />
              <ReadonlyField label="Merchant Center ID" value={form.gmcId} />
              <FieldRow label="1日予算 (¥)"><input type="number" defaultValue={Math.round(budget * 0.22)} className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="Target ROAS"><input value={form.pmaxRoas} onChange={(e) => sf('pmaxRoas', e.target.value)} className="input-base text-xs h-8" /></FieldRow>
            </div>
            <div className="border-t pt-3 mt-1" style={{ borderColor: 'var(--border-subtle)' }}>
              <ToggleRow id="pmax-assets" label="🎨 アセットグループ & オーディエンスシグナル" checked={form.semiPmaxAssets} onChange={(v) => sf('semiPmaxAssets', v)} />
              {form.semiPmaxAssets ? <p className="text-[11px] text-[var(--positive)] mt-1">🤖 Auto ON — AIがアセット生成・オーディエンス選定</p> : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <FieldRow label="Headline 1 (max 30)"><input placeholder="Headline 1" className="input-base text-xs h-8" /></FieldRow>
                  <FieldRow label="Headline 2 (max 30)"><input placeholder="Headline 2" className="input-base text-xs h-8" /></FieldRow>
                  <div className="col-span-2"><FieldRow label="Description (max 90)"><textarea placeholder="Description…" className="input-base text-xs" rows={2} style={{ height: 'auto', paddingTop: 8, paddingBottom: 8 }} /></FieldRow></div>
                </div>
              )}
            </div>
          </AccordionSection>
        )}

        {(isDir || isAw) && (
          <AccordionSection icon="📘" title="TDA-EXP (PSO)" badge="Meta Advantage+ Shopping" badgeColor="#1877F2">
            <InfoBox>Meta ASCは単一広告セット構成。カタログダイナミック広告をFeed・Reels・Storiesへ配信します。</InfoBox>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">必須接続フィールド</p>
            <div className="grid grid-cols-2 gap-2">
              <ReadonlyField label="Meta Ad Account ID" value={form.metaAccount} />
              <ReadonlyField label="Pixel ID" value={form.metaPixel} />
              <ReadonlyField label="Catalog ID" value={form.metaCatalog} />
              <FieldRow label="1日予算 (¥)"><input type="number" defaultValue={Math.round(budget * 0.12)} className="input-base text-xs h-8" /></FieldRow>
            </div>
            <div className="border-t pt-3 mt-1" style={{ borderColor: 'var(--border-subtle)' }}>
              <ToggleRow id="pso-creative" label="🎨 オーディエンス & クリエイティブ" checked={form.semiPsoCreative} onChange={(v) => sf('semiPsoCreative', v)} />
              {form.semiPsoCreative ? <p className="text-[11px] text-[var(--positive)] mt-1">🤖 Auto ON — AIがプライマリテキスト生成・Advantage+プレースメント選定</p> : (
                <div className="mt-2 space-y-2">
                  <FieldRow label="Primary Text"><input placeholder="例: 秋冬ウールコレクション登場" className="input-base text-xs h-8" /></FieldRow>
                  <div className="grid grid-cols-2 gap-2">
                    <FieldRow label="CTA"><select className="select-base text-xs h-8"><option>SHOP_NOW</option><option>LEARN_MORE</option><option>BUY_NOW</option></select></FieldRow>
                    <FieldRow label="Placements"><select className="select-base text-xs h-8"><option>Advantage+ Placements</option><option>Feed Only</option></select></FieldRow>
                  </div>
                </div>
              )}
            </div>
          </AccordionSection>
        )}
      </div>
    )
  }

  const renderManualSetup = () => {
    const isDir = form.group === 'direct'
    const isAw = form.group === 'awareness'
    const allTypes: { type: SubProductType; label: string }[] = isDir ? [
      { type: 'RPP', label: 'RPP' }, { type: 'BTA', label: 'BTA' }, { type: 'ITA', label: 'ITA' },
      { type: 'BTA_GENRE', label: 'BTA Genre' }, { type: 'CA', label: 'CA' }, { type: 'CPA', label: 'CPA' },
      { type: 'RPP_EXP_PMAX', label: 'RPP-EXP (P-Max)' }, { type: 'TDA_EXP_PSO', label: 'TDA-EXP (PSO)' },
    ] : isAw ? [
      { type: 'TDA', label: 'TDA' }, { type: 'TDA_KW', label: 'TDA-KW' }, { type: 'TDA_EXP_PSO', label: 'TDA-EXP (PSO)' },
    ] : [{ type: 'CPD' as SubProductType, label: 'CPD' }]

    return (
      <div className="space-y-4">
        <WarnBox>Manual モード: すべてのフィールドを手動入力。AI補助はありません。</WarnBox>
        <div>
          <p className="text-xs font-medium text-[var(--text-secondary)] mb-2">サブキャンペーンタイプを選択</p>
          <div className="flex flex-wrap gap-2">
            {allTypes.map(({ type, label }) => {
              const active = form.manualTypes.has(type)
              return (
                <label key={type} className="flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all" style={active ? { background: 'var(--brand)', color: '#fff', borderColor: 'var(--brand)' } : { background: 'var(--surface-3)', color: 'var(--text-secondary)', borderColor: 'var(--border-subtle)' }}>
                  <input type="checkbox" checked={active} onChange={() => toggleManualType(type)} className="sr-only" />
                  {label}
                </label>
              )
            })}
          </div>
        </div>

        {form.manualTypes.has('RPP') && (
          <AccordionSection icon="🔍" title="RPP — Manual Setup" badgeColor="var(--direct)" defaultOpen>
            <div className="grid grid-cols-3 gap-2">
              <FieldRow label="Bid Strategy"><select className="select-base text-xs h-8"><option>Enhanced CPC</option><option>Target ROAS</option></select></FieldRow>
              <FieldRow label="1日予算 (¥)"><input type="number" className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="Target ROAS"><input placeholder="3.0" className="input-base text-xs h-8" /></FieldRow>
            </div>
            <p className="text-[11px] font-semibold text-[var(--text-secondary)]">Keywords (手動)</p>
            <div className="max-h-40 overflow-y-auto rounded-xl border text-[10px]" style={{ borderColor: 'var(--border-subtle)' }}>
              <table className="w-full"><thead style={{ background: 'var(--surface-3)' }}><tr>{['ID', 'キーワード', 'Match', 'Bid ¥'].map((h) => <th key={h} className="text-left px-2 py-1.5 text-[var(--text-muted)] font-medium border-b" style={{ borderColor: 'var(--border-subtle)' }}>{h}</th>)}</tr></thead>
                <tbody>{DEMO_KEYWORDS.map((k) => <tr key={k.id} className="border-b last:border-0" style={{ borderColor: 'var(--border-subtle)' }}><td className="px-2 py-1 text-[var(--text-muted)] font-mono">{k.id}</td><td className="px-2 py-1">{k.t}</td><td className="px-2 py-1"><select className="text-[9px] px-1 rounded" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}><option>broad</option><option>phrase</option><option>exact</option></select></td><td className="px-2 py-1"><input type="number" defaultValue={k.b} className="w-14 px-1 py-0.5 rounded text-[10px] font-mono" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }} /></td></tr>)}</tbody>
              </table>
            </div>
          </AccordionSection>
        )}

        {form.manualTypes.has('RPP_EXP_PMAX') && (
          <AccordionSection icon="🌐" title="RPP-EXP (P-Max) — Manual" badge="Google P-Max" badgeColor="#4285F4">
            <InfoBox>P-Maxにキーワードはありません。アセットと接続情報を提供してください。</InfoBox>
            <div className="grid grid-cols-2 gap-2">
              <ReadonlyField label="Google Ads Account" value={form.gadsAccount} />
              <ReadonlyField label="Merchant Center ID" value={form.gmcId} />
              <FieldRow label="1日予算 (¥)"><input type="number" className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="Target ROAS"><input placeholder="2.9" className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="Headline 1"><input placeholder="Headline 1" className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="Headline 2"><input placeholder="Headline 2" className="input-base text-xs h-8" /></FieldRow>
            </div>
          </AccordionSection>
        )}

        {form.manualTypes.has('TDA_EXP_PSO') && (
          <AccordionSection icon="📘" title="TDA-EXP (PSO) — Manual" badge="Meta ASC" badgeColor="#1877F2">
            <InfoBox>Meta ASC: 単一広告セット。カタログダイナミック広告を使用します。</InfoBox>
            <div className="grid grid-cols-2 gap-2">
              <ReadonlyField label="Meta Ad Account" value={form.metaAccount} />
              <ReadonlyField label="Pixel ID" value={form.metaPixel} />
              <ReadonlyField label="Catalog ID" value={form.metaCatalog} />
              <FieldRow label="1日予算 (¥)"><input type="number" className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="Primary Text"><input placeholder="Primary text…" className="input-base text-xs h-8" /></FieldRow>
              <FieldRow label="CTA"><select className="select-base text-xs h-8"><option>SHOP_NOW</option><option>LEARN_MORE</option><option>BUY_NOW</option></select></FieldRow>
            </div>
          </AccordionSection>
        )}
      </div>
    )
  }

  const renderStep4 = () => {
    if (form.mode === 'auto') return renderAutoSetup()
    if (form.mode === 'semi') return renderSemiSetup()
    return renderManualSetup()
  }

  // ── Step 5 ────────────────────────────────────────────────────────────────
  const renderStep5 = () => {
    const subProducts = buildSubProducts()
    const modeLabel = form.mode ? { auto: '完全自動', semi: 'Semi-Auto', manual: '手動' }[form.mode] : '—'
    const groupColor = form.group ? { event: 'var(--event)', awareness: 'var(--awareness)', direct: 'var(--direct)' }[form.group] : undefined
    const payload = {
      merchant_id: currentMerchant.id,
      campaign_name: form.name,
      product_group: form.group,
      mode: form.mode,
      budget: { daily_jpy: Number(form.dailyBudget), total_jpy: Number(form.totalBudget) },
      start_date: form.startDate, end_date: form.endDate,
      sub_campaigns: subProducts.map((s) => ({
        type: s.type, auto_managed: s.autoManaged,
        ...(s.googleAdsAccount ? { google_ads_account: s.googleAdsAccount, merchant_center: s.merchantCenterId, target_roas: s.targetRoas } : {}),
        ...(s.metaAdAccount ? { meta_ad_account: s.metaAdAccount, pixel: s.metaPixelId, catalog: s.metaCatalogId } : {}),
        status: s.status,
      })),
    }
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'グループ', value: form.group ? { event: '① Event', awareness: '② Awareness', direct: '③ Direct' }[form.group] : '—', color: groupColor },
            { label: 'モード', value: modeLabel, color: form.mode ? { auto: '#2E6BE6', semi: '#C49318', manual: '#6B7280' }[form.mode] : undefined },
            { label: '1日予算', value: `¥${Number(form.dailyBudget).toLocaleString()}` },
          ].map(({ label, value, color }) => (
            <div key={label} className="p-3 rounded-xl border text-center" style={{ background: 'var(--surface-3)', borderColor: 'var(--border-subtle)' }}>
              <div className="text-[10px] text-[var(--text-muted)] mb-1">{label}</div>
              <div className="text-sm font-bold" style={color ? { color } : { color: 'var(--text-primary)' }}>{value}</div>
            </div>
          ))}
        </div>
        <div>
          <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">サブキャンペーン ({subProducts.length} 件)</p>
          <div className="space-y-1">
            {subProducts.map((s) => (
              <div key={s.type} className="flex items-center justify-between px-3 py-2 rounded-lg text-xs" style={{ background: 'var(--surface-3)', border: '1px solid var(--border-subtle)' }}>
                <span className="font-semibold text-[var(--text-primary)]">{s.type.replace(/_/g, '-')}</span>
                <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border', s.autoManaged ? 'bg-positive/10 text-[var(--positive)] border-positive/30' : 'bg-[var(--surface-hover)] text-[var(--text-muted)] border-[var(--border-subtle)]')}>
                  {s.autoManaged ? 'Auto' : 'Manual'}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-[var(--text-secondary)] mb-2">API Payload (バックエンド送信)</p>
          <div className="code-block text-[10px] max-h-48 overflow-y-auto">
            <pre dangerouslySetInnerHTML={{ __html: syntaxHighlight(JSON.stringify(payload, null, 2)) }} />
          </div>
        </div>
        <div className="flex items-start gap-2 p-3 rounded-xl border text-xs" style={{ background: 'var(--positive-bg)', borderColor: 'rgba(22,163,74,0.3)', color: 'var(--text-secondary)' }}>
          <Sparkles size={12} className="text-[var(--positive)] shrink-0 mt-0.5" />
          <span>送信後25分以内にキャンペーンが有効化されます。P-Max・PSO はGoogle/Metaアカウント接続確認後に起動します。</span>
        </div>
      </div>
    )
  }

  function syntaxHighlight(json: string): string {
    return json.replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      (m) => {
        if (/^"/.test(m)) return /:$/.test(m) ? `<span class="json-key">${m}</span>` : `<span class="json-str">${m}</span>`
        if (/true|false/.test(m)) return `<span class="json-bool">${m}</span>`
        return `<span class="json-num">${m}</span>`
      },
    )
  }

  const stepContent: Record<number, React.ReactNode> = {
    1: renderStep1(), 2: renderStep2(), 3: renderStep3(), 4: renderStep4(), 5: renderStep5(),
  }

  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && handleClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-40 animate-fade-in" />
        <Dialog.Content className="fixed z-50 inset-0 flex items-center justify-center p-4" aria-labelledby={`${uid}-title`}>
          <div className="bg-[var(--surface-1)] rounded-2xl shadow-modal border border-[var(--border-default)] w-full max-w-2xl max-h-[92vh] flex flex-col animate-slide-up">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] shrink-0">
              <Dialog.Title id={`${uid}-title`} className="font-display text-lg font-semibold text-[var(--text-primary)]">
                新規キャンペーン作成
              </Dialog.Title>
              <Dialog.Close asChild>
                <button onClick={handleClose} className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-3)] transition-colors">
                  <X size={16} />
                </button>
              </Dialog.Close>
            </div>
            <StepIndicator />
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {stepContent[step]}
            </div>
            <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--border-subtle)] shrink-0">
              <button onClick={handleBack} disabled={step === 1} className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 disabled:cursor-not-allowed px-3 py-1.5 rounded-lg hover:bg-[var(--surface-3)] transition-colors">
                <ChevronLeft size={14} />戻る
              </button>
              <div className="flex items-center gap-3">
                <span className="text-xs text-[var(--text-muted)]">{step} / {TOTAL_STEPS}</span>
                {step < TOTAL_STEPS ? (
                  <button onClick={handleNext} className="flex items-center gap-1.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium px-5 py-1.5 rounded-xl shadow-sm transition-colors">
                    次へ<ChevronRight size={14} />
                  </button>
                ) : (
                  <button onClick={handleSubmit} className="flex items-center gap-1.5 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium px-5 py-1.5 rounded-xl shadow-sm transition-colors">
                    <Zap size={13} />キャンペーンを送信
                  </button>
                )}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
