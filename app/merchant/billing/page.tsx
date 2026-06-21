'use client'

import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Plus, Download, X, CreditCard } from 'lucide-react'
import { billingData } from '@/lib/data'
import { useAppStore } from '@/lib/store'
import { t } from '@/lib/i18n'
import { formatCurrency } from '@/lib/utils'

const CREDIT_OPTIONS = [5000, 10000, 30000, 50000, 100000, 200000]

const PAYMENT_METHODS = [
  { value: 'card_4242', label: 'Visa •••• 4242' },
  { value: 'card_1234', label: 'Mastercard •••• 1234' },
  { value: 'bank', label: 'Bank Transfer' },
]

function StatCard({
  label, value, sub, accent,
}: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-2">
      <span className="text-xs text-[var(--text-muted)]">{label}</span>
      <p className={`text-2xl font-display font-bold ${accent ? 'text-[var(--brand)]' : 'text-[var(--text-primary)]'}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-[var(--text-muted)]">{sub}</p>}
    </div>
  )
}

export default function BillingPage() {
  const { showToast, language } = useAppStore()
  const tl = t(language)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedAmount, setSelectedAmount] = useState<number>(50000)
  const [customAmount, setCustomAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('card_4242')
  const [adding, setAdding] = useState(false)

  const { currentCredits, usedCredits, invoices } = billingData
  const totalCredits = currentCredits + usedCredits
  const usedPct = Math.round((usedCredits / totalCredits) * 100)
  const remaining = currentCredits

  function handleAddCredits() {
    setAdding(true)
    const amount = customAmount ? Number(customAmount) : selectedAmount
    setTimeout(() => {
      setAdding(false)
      setDialogOpen(false)
      setCustomAmount('')
      showToast(`${formatCurrency(amount)} ${tl.billing.addCredits}`, 'success')
    }, 900)
  }

  return (
    <div className="flex flex-col gap-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-display font-semibold text-[var(--text-primary)]">{tl.billing.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{tl.billing.subtitle}</p>
        </div>

        <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
          <Dialog.Trigger asChild>
            <button className="h-9 px-3.5 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all inline-flex items-center gap-2">
              <Plus size={14} />
              {tl.billing.addCredits}
            </button>
          </Dialog.Trigger>

          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" />
            <Dialog.Content className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-[var(--surface-2)] border border-[var(--border-default)] rounded-2xl shadow-modal p-6 flex flex-col gap-5 animate-slide-up">
              <div className="flex items-center justify-between">
                <Dialog.Title className="text-base font-semibold text-[var(--text-primary)]">
                  {tl.billing.addCredits}
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button className="p-1.5 rounded hover:bg-[var(--surface-3)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors">
                    <X size={16} />
                  </button>
                </Dialog.Close>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs text-[var(--text-muted)]">{tl.billing.addAmount}</label>
                <div className="grid grid-cols-3 gap-2">
                  {CREDIT_OPTIONS.map((amt) => (
                    <button
                      key={amt}
                      onClick={() => { setSelectedAmount(amt); setCustomAmount('') }}
                      className={`h-10 rounded-lg text-sm font-medium border transition-all ${
                        selectedAmount === amt && !customAmount
                          ? 'bg-[var(--brand)]/10 border-[var(--brand)]/50 text-[var(--brand)]'
                          : 'bg-[var(--surface-3)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {formatCurrency(amt, true)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-muted)]">{tl.billing.addAmount}</label>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="75000"
                  className="bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-[var(--text-muted)]">{tl.billing.paymentMethod}</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="bg-[var(--surface-3)] border border-[var(--border-subtle)] rounded-lg px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand)] transition-colors"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>

              <div className="bg-[var(--surface-3)] rounded-xl px-4 py-3 flex items-center justify-between border border-[var(--border-subtle)]">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <CreditCard size={14} />
                  <span className="text-xs">{tl.billing.balanceAfter}</span>
                </div>
                <span className="text-sm font-bold text-positive">
                  {formatCurrency(remaining + (customAmount ? Number(customAmount) : selectedAmount))}
                </span>
              </div>

              <div className="flex gap-2">
                <Dialog.Close asChild>
                  <button className="flex-1 h-9 rounded-lg text-sm font-medium bg-[var(--surface-3)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
                    {tl.common.cancel}
                  </button>
                </Dialog.Close>
                <button
                  onClick={handleAddCredits}
                  disabled={adding}
                  className="flex-1 h-9 rounded-lg text-sm font-medium bg-[var(--brand)] text-white hover:bg-[var(--brand-hover)] transition-all disabled:opacity-60"
                >
                  {adding ? tl.common.saving : tl.billing.confirm}
                </button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label={tl.billing.available} value={formatCurrency(currentCredits)} sub={tl.billing.remaining} accent />
        <StatCard label={tl.billing.used} value={formatCurrency(usedCredits)} sub={tl.billing.creditUsage} />
        <StatCard label={tl.billing.remaining} value={`${Math.round((currentCredits / totalCredits) * 100)}%`} sub={formatCurrency(totalCredits)} />
      </div>

      {/* Usage bar */}
      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.billing.creditUsage}</h2>
          <span className="text-xs text-[var(--text-muted)]">{usedPct}%</span>
        </div>
        <div className="h-3 bg-[var(--surface-3)] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${usedPct}%`,
              background: usedPct > 85 ? '#EF4444' : usedPct > 65 ? '#F59E0B' : '#BF0000',
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          <span>{tl.billing.used}: {formatCurrency(usedCredits)}</span>
          <span>{tl.billing.remaining}: {formatCurrency(currentCredits)}</span>
        </div>
      </div>

      {/* Invoice table */}
      <div className="bg-[var(--surface-2)] rounded-xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tl.billing.invoiceHistory}</h2>
          <span className="text-xs text-[var(--text-muted)]">{invoices.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {[tl.billing.period, tl.billing.amount, tl.billing.status, ''].map((h) => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--surface-hover)] transition-colors">
                  <td className="px-5 py-3.5 text-[var(--text-primary)] font-medium">{inv.period}</td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)] font-semibold">{formatCurrency(inv.amount)}</td>
                  <td className="px-5 py-3.5">
                    {inv.paid ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs font-medium bg-positive/10 text-positive border-positive/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-positive" />
                        {tl.billing.paid}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border text-xs font-medium bg-warning/10 text-warning border-warning/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                        {tl.billing.unpaid}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => showToast(`${inv.period} — ${tl.billing.download}`, 'info')}
                      className="h-7 px-2.5 rounded-lg text-xs font-medium bg-[var(--surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] transition-all inline-flex items-center gap-1.5"
                    >
                      <Download size={12} />
                      {tl.billing.download}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
