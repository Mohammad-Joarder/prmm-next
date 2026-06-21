'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Download } from 'lucide-react'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'

type TabKey = 'merchant' | 'ecc' | 'agency' | 'admin'

function Arrow({ x1, y1, x2, y2, color = '#8B90A7' }: { x1: number; y1: number; x2: number; y2: number; color?: string }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.5} markerEnd="url(#arrowhead)" />
}

function ArrowDef({ id = 'arrowhead', color = '#8B90A7' }: { id?: string; color?: string }) {
  return (
    <defs>
      <marker id={id} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
        <path d="M0,0 L0,6 L8,3 z" fill={color} />
      </marker>
    </defs>
  )
}

interface NodeProps { x: number; y: number; w?: number; h?: number; label: string; sub?: string; fill?: string; stroke?: string; textColor?: string; rx?: number }

function Node({ x, y, w = 120, h = 36, label, sub, fill = '#1A1D2A', stroke = 'rgba(255,255,255,0.12)', textColor = '#F0F2F8', rx = 8 }: NodeProps) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} stroke={stroke} strokeWidth={1} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 4.5)} textAnchor="middle" fill={textColor} fontSize="11" fontFamily="Inter, sans-serif" fontWeight="500">{label}</text>
      {sub && <text x={x + w / 2} y={y + h / 2 + 10} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9" fontFamily="Inter, sans-serif">{sub}</text>}
    </g>
  )
}

function Diamond({ x, y, w = 80, h = 36, label, fill = '#222536', stroke = 'rgba(255,255,255,0.2)' }: { x: number; y: number; w?: number; h?: number; label: string; fill?: string; stroke?: string }) {
  const cx = x + w / 2, cy = y + h / 2
  const pts = `${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`
  return (
    <g>
      <polygon points={pts} fill={fill} stroke={stroke} strokeWidth={1} />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="#F0F2F8" fontSize="10" fontFamily="Inter, sans-serif" fontWeight="500">{label}</text>
    </g>
  )
}

export default function FlowsPage() {
  const { language } = useAppStore()
  const tl = t(language)
  const [activeTab, setActiveTab] = useState<TabKey>('merchant')

  const TABS: { key: TabKey; label: string }[] = [
    { key: 'merchant', label: tl.roles.merchant },
    { key: 'ecc', label: tl.roles.ecc },
    { key: 'agency', label: tl.roles.agency },
    { key: 'admin', label: tl.roles.admin },
  ]

  function handleExportPNG() {
    const svgEl = document.querySelector(`[data-flow="${activeTab}"]`) as SVGSVGElement | null
    if (!svgEl) return
    const bbox = svgEl.viewBox.baseVal
    const canvas = document.createElement('canvas')
    const scale = 2
    canvas.width = bbox.width * scale
    canvas.height = bbox.height * scale
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const serializer = new XMLSerializer()
    const svgStr = serializer.serializeToString(svgEl)
    const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(svgBlob)
    const img = new Image()
    img.onload = () => {
      ctx.fillStyle = '#0D0F16'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      const a = document.createElement('a')
      a.download = `flow-${activeTab}.png`
      a.href = canvas.toDataURL('image/png')
      a.click()
    }
    img.src = url
  }

  const legends: Record<TabKey, { color: string; label: string }[]> = {
    merchant: [
      { color: '#BF0000', label: tl.roles.merchant },
      { color: '#2E6BE6', label: 'PRMM-Next (UI Shell)' },
      { color: '#22C55E', label: 'Campaign API Service (CMP-Ops)' },
      { color: '#F59E0B', label: 'Campaign Config Engine + NG Svc' },
      { color: '#A855F7', label: 'AI Campaign Assistant (Vertex AI)' },
      { color: '#06B6D4', label: 'Report API Service (RAP)' },
    ],
    ecc: [
      { color: '#2E6BE6', label: tl.roles.ecc },
      { color: '#A855F7', label: 'AI Campaign Assistant — ECC Actions' },
      { color: '#22C55E', label: 'Campaign API Service / Audit' },
      { color: '#F59E0B', label: 'Budget Controller / Campaign Event Bus' },
      { color: '#BF0000', label: tl.ecc.renewalDue },
    ],
    agency: [
      { color: '#22C55E', label: 'A: Bulk Create — Campaign API + FaaS' },
      { color: '#F59E0B', label: 'B: Bid Polling — Bid Management Service' },
      { color: '#06B6D4', label: 'C: BI Export — On-Demand Report Service (RAP)' },
      { color: '#8B90A7', label: 'API Gateway (Apigee) / Campaign Config Engine' },
    ],
    admin: [
      { color: '#22C55E', label: tl.admin.operational },
      { color: '#2E6BE6', label: 'Phase 2: CMP-Ops (Campaign API + Config Engine)' },
      { color: '#F59E0B', label: 'Campaign Config Engine / Stream Processor degraded' },
      { color: '#8B90A7', label: 'Phase 3–4: RAP (BigQuery / Dataflow) + Full 7→3' },
      { color: '#BF0000', label: 'NG Management Service' },
    ],
  }

  return (
    <div className="min-h-screen bg-[var(--surface-0)] text-[var(--text-primary)]">
      {/* Header */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="inline-flex items-center gap-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-sm transition-colors">
            <ArrowLeft className="w-4 h-4" />
            {tl.flows.back}
          </Link>
          <h1 className="text-lg font-display font-semibold text-[var(--text-primary)]">{tl.flows.title}</h1>
        </div>
        <button
          onClick={handleExportPNG}
          className="inline-flex items-center gap-2 bg-[var(--surface-3)] hover:bg-[var(--surface-hover)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-1.5 rounded-xl text-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          {tl.flows.exportPng}
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-1)] px-6">
        <div className="flex gap-1">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-[var(--brand)] text-[var(--text-primary)]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SVG content */}
      <div className="p-8">
        <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] rounded-2xl p-6 shadow-card">
          {activeTab === 'merchant' && (
            <svg data-flow="merchant" viewBox="0 0 900 560" className="w-full" style={{ fontFamily: 'Inter, sans-serif' }}>
              <ArrowDef />
              {[
                { label: 'Merchant', y: 60, color: '#BF0000' },
                { label: 'PRMM-Next UI', y: 140, color: '#2E6BE6' },
                { label: 'Campaign API', y: 220, color: '#22C55E' },
                { label: 'Config Engine', y: 300, color: '#F59E0B' },
                { label: 'AI Copilot', y: 380, color: '#A855F7' },
                { label: 'Reporting', y: 460, color: '#06B6D4' },
              ].map((ln, i) => (
                <g key={ln.label}>
                  <rect x={0} y={ln.y - 10} width={900} height={70} fill={i % 2 === 0 ? '#13151E' : '#1A1D2A'} />
                  <rect x={0} y={ln.y - 10} width={100} height={70} fill={ln.color + '22'} />
                  <text x={50} y={ln.y + 28} textAnchor="middle" fill={ln.color} fontSize="10" fontWeight="600">{ln.label}</text>
                  <line x1={100} y1={ln.y - 10} x2={100} y2={ln.y + 60} stroke="rgba(255,255,255,0.07)" strokeWidth={1} />
                </g>
              ))}
              <text x={500} y={30} textAnchor="middle" fill="#F0F2F8" fontSize="13" fontWeight="600">Merchant Campaign Flow</text>
              <Node x={110} y={65} w={90} h={32} label="Login" fill="#2E6BE622" stroke="#2E6BE6" textColor="#2E6BE6" />
              <Node x={110} y={148} w={90} h={32} label="Dashboard" fill="#2E6BE622" stroke="#2E6BE6" textColor="#2E6BE6" />
              <Node x={110} y={388} w={110} h={32} label="AI Insight" sub="ROAS Advice" fill="#A855F722" stroke="#A855F7" textColor="#A855F7" />
              <Node x={240} y={65} w={110} h={32} label="New Campaign" fill="#BF000022" stroke="#BF0000" textColor="#BF0000" />
              <Node x={240} y={148} w={110} h={32} label="Goal Select" sub="event/awareness/direct" fill="#2E6BE622" stroke="#2E6BE6" textColor="#2E6BE6" />
              <Node x={240} y={388} w={110} h={32} label="AI Plan" sub="Budget/Bid Rec." fill="#A855F722" stroke="#A855F7" textColor="#A855F7" />
              <Node x={380} y={148} w={100} h={32} label="Mode Select" sub="auto / custom" fill="#2E6BE622" stroke="#2E6BE6" textColor="#2E6BE6" />
              <Node x={380} y={65} w={120} h={32} label="Creative/KW" fill="#BF000022" stroke="#BF0000" textColor="#BF0000" />
              <Node x={380} y={308} w={100} h={32} label="NG Check" sub="Rules Engine" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={510} y={228} w={110} h={32} label="Create Campaign" sub="POST /campaigns" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Node x={510} y={308} w={110} h={32} label="Config Validate" sub="productGroup" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={640} y={65} w={100} h={32} label="Review" fill="#BF000022" stroke="#BF0000" textColor="#BF0000" />
              <Node x={640} y={228} w={120} h={32} label="Review → Live" sub="~25min" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Node x={770} y={65} w={100} h={32} label="Monitor" fill="#BF000022" stroke="#BF0000" textColor="#BF0000" />
              <Node x={770} y={468} w={110} h={32} label="Attribution" sub="Report T+4h" fill="#06B6D422" stroke="#06B6D4" textColor="#06B6D4" />
              <Arrow x1={155} y1={97} x2={155} y2={148} color="#2E6BE6" />
              <Arrow x1={155} y1={180} x2={155} y2={388} color="#A855F7" />
              <Arrow x1={220} y1={404} x2={240} y2={404} color="#A855F7" />
              <Arrow x1={295} y1={97} x2={295} y2={148} color="#2E6BE6" />
              <Arrow x1={200} y1={81} x2={240} y2={81} color="#BF0000" />
              <Arrow x1={350} y1={164} x2={380} y2={164} color="#2E6BE6" />
              <Arrow x1={295} y1={388} x2={440} y2={97} color="#A855F7" />
              <Arrow x1={440} y1={97} x2={430} y2={148} color="#BF0000" />
              <Arrow x1={430} y1={180} x2={430} y2={308} color="#F59E0B" />
              <Arrow x1={480} y1={324} x2={510} y2={244} color="#22C55E" />
              <Arrow x1={565} y1={260} x2={565} y2={308} color="#F59E0B" />
              <Arrow x1={620} y1={244} x2={640} y2={81} color="#BF0000" />
              <Arrow x1={690} y1={97} x2={700} y2={228} color="#22C55E" />
              <Arrow x1={760} y1={244} x2={820} y2={97} color="#BF0000" />
              <Arrow x1={820} y1={97} x2={825} y2={468} color="#06B6D4" />
            </svg>
          )}

          {activeTab === 'ecc' && (
            <svg data-flow="ecc" viewBox="0 0 800 440" className="w-full" style={{ fontFamily: 'Inter, sans-serif' }}>
              <defs>
                <marker id="arr-ecc2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#8B90A7" /></marker>
                <marker id="arr-ecc2-blue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#2E6BE6" /></marker>
                <marker id="arr-ecc2-green" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#22C55E" /></marker>
                <marker id="arr-ecc2-amber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#F59E0B" /></marker>
              </defs>
              <text x={400} y={28} textAnchor="middle" fill="#F0F2F8" fontSize="13" fontWeight="600">ECC Workflow</text>
              <Node x={30} y={55} w={90} h={36} label="ECC Login" fill="#2E6BE622" stroke="#2E6BE6" textColor="#2E6BE6" />
              <Node x={150} y={55} w={100} h={36} label="Portfolio" sub="Merchant List" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={280} y={55} w={120} h={36} label="AI Action List" sub="Priority Order" fill="#A855F722" stroke="#A855F7" textColor="#A855F7" />
              <Node x={430} y={55} w={100} h={36} label="Delegate View" sub="Merchant Screen" fill="#2E6BE622" stroke="#2E6BE6" textColor="#2E6BE6" />
              <Node x={560} y={55} w={100} h={36} label="Edit Execute" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={690} y={55} w={90} h={36} label="Audit Log" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <line x1={120} y1={73} x2={150} y2={73} stroke="#2E6BE6" strokeWidth={1.5} markerEnd="url(#arr-ecc2-blue)" />
              <line x1={250} y1={73} x2={280} y2={73} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" />
              <line x1={400} y1={73} x2={430} y2={73} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" />
              <line x1={530} y1={73} x2={560} y2={73} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" />
              <line x1={660} y1={73} x2={690} y2={73} stroke="#22C55E" strokeWidth={1.5} markerEnd="url(#arr-ecc2-green)" />
              <text x={340} y={138} textAnchor="middle" fill="#A855F7" fontSize="10">AI Branch</text>
              <Node x={150} y={165} w={110} h={34} label="Upsell" sub="Plan Proposal" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Node x={290} y={165} w={110} h={34} label="Attention" sub="Perf. Warning" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={430} y={165} w={110} h={34} label="Renewal" sub="Credit Balance" fill="#BF000022" stroke="#BF0000" textColor="#BF0000" />
              <line x1={340} y1={91} x2={205} y2={165} stroke="#A855F7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" strokeDasharray="4,3" />
              <line x1={340} y1={91} x2={345} y2={165} stroke="#A855F7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" strokeDasharray="4,3" />
              <line x1={340} y1={91} x2={485} y2={165} stroke="#A855F7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" strokeDasharray="4,3" />
              <line x1={205} y1={199} x2={480} y2={73} stroke="#8B90A7" strokeWidth={1} markerEnd="url(#arr-ecc2)" />
              <line x1={345} y1={199} x2={480} y2={91} stroke="#8B90A7" strokeWidth={1} markerEnd="url(#arr-ecc2)" />
              <line x1={485} y1={199} x2={480} y2={91} stroke="#8B90A7" strokeWidth={1} markerEnd="url(#arr-ecc2)" />
              <Node x={30} y={280} w={130} h={36} label="Bulk Actions" sub="Up to 200" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={200} y={280} w={120} h={36} label="API bulk endpoint" sub="POST /campaigns/bulk" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Node x={360} y={280} w={110} h={36} label="Webhook" sub="batch.completed" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={510} y={280} w={120} h={36} label="Report Check" sub="Attribution T+4h" fill="#06B6D422" stroke="#06B6D4" textColor="#06B6D4" />
              <line x1={160} y1={298} x2={200} y2={298} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" />
              <line x1={320} y1={298} x2={360} y2={298} stroke="#F59E0B" strokeWidth={1.5} markerEnd="url(#arr-ecc2-amber)" />
              <line x1={470} y1={298} x2={510} y2={298} stroke="#06B6D4" strokeWidth={1.5} markerEnd="url(#arr-ecc2)" />
              <line x1={200} y1={91} x2={95} y2={280} stroke="#8B90A7" strokeWidth={1} strokeDasharray="4,3" markerEnd="url(#arr-ecc2)" />
            </svg>
          )}

          {activeTab === 'agency' && (
            <svg data-flow="agency" viewBox="0 0 900 420" className="w-full" style={{ fontFamily: 'Inter, sans-serif' }}>
              <defs>
                <marker id="arr-ag2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#8B90A7" /></marker>
                <marker id="arr-ag2-green" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#22C55E" /></marker>
                <marker id="arr-ag2-amber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#F59E0B" /></marker>
                <marker id="arr-ag2-blue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#06B6D4" /></marker>
              </defs>
              <text x={450} y={28} textAnchor="middle" fill="#F0F2F8" fontSize="13" fontWeight="600">Agency API — Integration Scenarios</text>
              <text x={10} y={65} fill="#22C55E" fontSize="11" fontWeight="600">A: Bulk Create</text>
              <text x={10} y={185} fill="#F59E0B" fontSize="11" fontWeight="600">B: Bid Polling</text>
              <text x={10} y={305} fill="#06B6D4" fontSize="11" fontWeight="600">C: BI Export</text>
              <line x1={0} y1={160} x2={900} y2={160} stroke="rgba(255,255,255,0.07)" strokeWidth={1} />
              <line x1={0} y1={280} x2={900} y2={280} stroke="rgba(255,255,255,0.07)" strokeWidth={1} />
              <Node x={90} y={48} w={120} h={34} label="Agency System" sub="OAuth 2.0" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Node x={240} y={48} w={120} h={34} label="POST /campaigns/bulk" sub="Up to 200" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={390} y={48} w={110} h={34} label="Apigee GW" sub="rate limit" fill="#1A1D2A" stroke="rgba(255,255,255,0.15)" />
              <Node x={530} y={48} w={110} h={34} label="Config Engine" sub="Validate" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={670} y={48} w={110} h={34} label="batch_id" sub="+ Webhook" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <line x1={210} y1={65} x2={240} y2={65} stroke="#22C55E" strokeWidth={1.5} markerEnd="url(#arr-ag2-green)" />
              <line x1={360} y1={65} x2={390} y2={65} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ag2)" />
              <line x1={500} y1={65} x2={530} y2={65} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ag2)" />
              <line x1={640} y1={65} x2={670} y2={65} stroke="#22C55E" strokeWidth={1.5} markerEnd="url(#arr-ag2-green)" />
              <Node x={90} y={168} w={120} h={34} label="Agency DSP" sub="30s polling" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={240} y={168} w={120} h={34} label="GET /campaigns" sub="status=live" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={390} y={168} w={110} h={34} label="Campaign API" sub="CMP-Ops" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Diamond x={530} y={162} w={100} h={46} label="ROAS < target?" fill="#222536" stroke="#F59E0B" />
              <Node x={660} y={168} w={120} h={34} label="PUT /campaigns/{id}" sub="bid_strategy" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <line x1={210} y1={185} x2={240} y2={185} stroke="#F59E0B" strokeWidth={1.5} markerEnd="url(#arr-ag2-amber)" />
              <line x1={360} y1={185} x2={390} y2={185} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ag2)" />
              <line x1={500} y1={185} x2={530} y2={185} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ag2)" />
              <line x1={630} y1={185} x2={660} y2={185} stroke="#F59E0B" strokeWidth={1.5} markerEnd="url(#arr-ag2-amber)" />
              <path d="M780,185 C820,185 820,168 90,168" fill="none" stroke="#F59E0B" strokeWidth={1} strokeDasharray="5,4" markerEnd="url(#arr-ag2-amber)" />
              <text x={580} y={153} fill="#F59E0B" fontSize="9">Yes → Update</text>
              <text x={580} y={215} fill="#8B90A7" fontSize="9">No → Next cycle</text>
              <Node x={90} y={288} w={120} h={34} label="BI Pipeline" sub="04:00 JST daily" fill="#06B6D422" stroke="#06B6D4" textColor="#06B6D4" />
              <Node x={240} y={288} w={120} h={34} label="GET /reports/raw" sub="30 days" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={390} y={288} w={110} h={34} label="Report API" sub="RAP + BigQuery" fill="#06B6D422" stroke="#06B6D4" textColor="#06B6D4" />
              <Node x={530} y={288} w={110} h={34} label="JSON pages" sub="next_page_token" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={670} y={288} w={110} h={34} label="DWH / Dashboard" sub="Tableau / Looker" fill="#06B6D422" stroke="#06B6D4" textColor="#06B6D4" />
              <line x1={210} y1={305} x2={240} y2={305} stroke="#06B6D4" strokeWidth={1.5} markerEnd="url(#arr-ag2-blue)" />
              <line x1={360} y1={305} x2={390} y2={305} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ag2)" />
              <line x1={500} y1={305} x2={530} y2={305} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-ag2)" />
              <line x1={640} y1={305} x2={670} y2={305} stroke="#06B6D4" strokeWidth={1.5} markerEnd="url(#arr-ag2-blue)" />
            </svg>
          )}

          {activeTab === 'admin' && (
            <svg data-flow="admin" viewBox="0 0 800 360" className="w-full" style={{ fontFamily: 'Inter, sans-serif' }}>
              <defs>
                <marker id="arr-adm2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#8B90A7" /></marker>
                <marker id="arr-adm2-amber" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#F59E0B" /></marker>
                <marker id="arr-adm2-green" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="#22C55E" /></marker>
              </defs>
              <text x={400} y={28} textAnchor="middle" fill="#F0F2F8" fontSize="13" fontWeight="600">Config Engine &amp; Migration Flow</text>
              <text x={10} y={55} fill="#F59E0B" fontSize="10" fontWeight="600">Config Engine</text>
              <Node x={10} y={62} w={110} h={34} label="Admin Portal" sub="PRMM-Next /admin" fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" />
              <Node x={150} y={62} w={120} h={34} label="productGroup Config" sub="event/awareness/direct" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={300} y={62} w={110} h={34} label="NG Rules Engine" sub="block / review" fill="#BF000022" stroke="#BF0000" textColor="#BF0000" />
              <Node x={440} y={62} w={110} h={34} label="Validation" sub="Config v2.4.1" fill="#F59E0B22" stroke="#F59E0B" textColor="#F59E0B" />
              <Node x={580} y={62} w={100} h={34} label="Audit Log" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <Node x={700} y={62} w={80} h={34} label="Applied" fill="#22C55E22" stroke="#22C55E" textColor="#22C55E" />
              <line x1={120} y1={79} x2={150} y2={79} stroke="#F59E0B" strokeWidth={1.5} markerEnd="url(#arr-adm2-amber)" />
              <line x1={270} y1={79} x2={300} y2={79} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-adm2)" />
              <line x1={410} y1={79} x2={440} y2={79} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-adm2)" />
              <line x1={550} y1={79} x2={580} y2={79} stroke="#22C55E" strokeWidth={1.5} markerEnd="url(#arr-adm2-green)" />
              <line x1={680} y1={79} x2={700} y2={79} stroke="#22C55E" strokeWidth={1.5} markerEnd="url(#arr-adm2-green)" />
              <line x1={0} y1={130} x2={800} y2={130} stroke="rgba(255,255,255,0.07)" strokeWidth={1} />
              <text x={10} y={152} fill="#8B90A7" fontSize="10" fontWeight="600">Migration Phases (FY26-27)</text>
              <rect x={10} y={162} width={160} height={60} rx={8} fill="#22C55E22" stroke="#22C55E" strokeWidth={1.5} />
              <text x={90} y={184} textAnchor="middle" fill="#22C55E" fontSize="11" fontWeight="600">Phase 1 — Done</text>
              <text x={90} y={198} textAnchor="middle" fill="#8B90A7" fontSize="9">Foundation</text>
              <text x={90} y={211} textAnchor="middle" fill="#8B90A7" fontSize="9">AuthaaS / Apigee / FaaS</text>
              <rect x={200} y={162} width={160} height={60} rx={8} fill="#2E6BE622" stroke="#2E6BE6" strokeWidth={1.5} strokeDasharray="6,3" />
              <text x={280} y={184} textAnchor="middle" fill="#2E6BE6" fontSize="11" fontWeight="600">Phase 2 — Active</text>
              <text x={280} y={198} textAnchor="middle" fill="#8B90A7" fontSize="9">Campaign Core (CMP-Ops)</text>
              <text x={280} y={211} textAnchor="middle" fill="#8B90A7" fontSize="9">Campaign API / Config / UI (68%)</text>
              <rect x={390} y={162} width={160} height={60} rx={8} fill="#1A1D2A" stroke="rgba(255,255,255,0.12)" strokeDasharray="4,4" />
              <text x={470} y={184} textAnchor="middle" fill="#8B90A7" fontSize="11" fontWeight="600">Phase 3 — Planned</text>
              <text x={470} y={198} textAnchor="middle" fill="#555870" fontSize="9">Report Platform (RAP)</text>
              <text x={470} y={211} textAnchor="middle" fill="#555870" fontSize="9">BigQuery / Dataflow — Oct 2026</text>
              <rect x={580} y={162} width={160} height={60} rx={8} fill="#1A1D2A" stroke="rgba(255,255,255,0.07)" strokeDasharray="4,4" />
              <text x={660} y={184} textAnchor="middle" fill="#555870" fontSize="11" fontWeight="600">Phase 4 — Planned</text>
              <text x={660} y={198} textAnchor="middle" fill="#555870" fontSize="9">Full Consolidation (7→3)</text>
              <text x={660} y={211} textAnchor="middle" fill="#555870" fontSize="9">FY27 — Mar 2027</text>
              <line x1={170} y1={192} x2={200} y2={192} stroke="#22C55E" strokeWidth={1.5} markerEnd="url(#arr-adm2-green)" />
              <line x1={360} y1={192} x2={390} y2={192} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-adm2)" />
              <line x1={550} y1={192} x2={580} y2={192} stroke="#8B90A7" strokeWidth={1.5} markerEnd="url(#arr-adm2)" />
              <text x={10} y={265} fill="#8B90A7" fontSize="10" fontWeight="600">Service Health</text>
              {[
                { label: 'Campaign API Svc', status: 'operational', x: 10 },
                { label: 'Config Engine', status: 'operational', x: 140 },
                { label: 'Auth as a Service', status: 'operational', x: 270 },
                { label: 'Report API Svc', status: 'operational', x: 400 },
                { label: 'Stream Processor', status: 'degraded', x: 530 },
                { label: 'API Gateway', status: 'operational', x: 660 },
              ].map(svc => (
                <g key={svc.label}>
                  <rect x={svc.x} y={273} width={120} height={32} rx={6} fill={svc.status === 'operational' ? '#22C55E11' : '#F59E0B22'} stroke={svc.status === 'operational' ? '#22C55E44' : '#F59E0B44'} />
                  <circle cx={svc.x + 12} cy={289} r={4} fill={svc.status === 'operational' ? '#22C55E' : '#F59E0B'} />
                  <text x={svc.x + 24} y={293} fill="#F0F2F8" fontSize="9.5">{svc.label}</text>
                </g>
              ))}
            </svg>
          )}
        </div>

        {/* Legend */}
        <div className="mt-6 flex flex-wrap gap-4">
          {legends[activeTab].map(item => (
            <div key={item.label} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }} />
              <span className="text-xs text-[var(--text-secondary)]">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
