'use client'

import { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/lib/store'

// ─── Types ────────────────────────────────────────────────────────────────────

type ToastType = 'success' | 'error' | 'info'

// ─── Icons ────────────────────────────────────────────────────────────────────

function SuccessIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill="var(--positive-bg)" />
      <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="var(--positive)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ErrorIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill="var(--negative-bg)" />
      <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="var(--negative)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <circle cx="8" cy="8" r="8" fill="var(--info-bg)" />
      <path d="M8 7v4" stroke="var(--info)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="8" cy="5" r="0.75" fill="var(--info)" />
    </svg>
  )
}

const ICON_MAP: Record<ToastType, React.ReactNode> = {
  success: <SuccessIcon />,
  error:   <ErrorIcon />,
  info:    <InfoIcon />,
}

// Left border accent color per type
const ACCENT_VAR: Record<ToastType, string> = {
  success: 'var(--positive)',
  error:   'var(--negative)',
  info:    'var(--info)',
}

// ─── Single toast item ────────────────────────────────────────────────────────

interface ToastItemProps {
  message:  string
  type:     ToastType
  onClose:  () => void
}

function ToastItem({ message, type, onClose }: ToastItemProps) {
  const [mounted, setMounted] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Trigger enter animation on mount
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  function dismiss() {
    setLeaving(true)
    timerRef.current = setTimeout(onClose, 200)
  }

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        minWidth: 280,
        maxWidth: 400,
        borderRadius: 12,
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        backgroundColor: 'var(--surface-2)',
        border: '1px solid var(--border-default)',
        borderLeft: `3px solid ${ACCENT_VAR[type]}`,
        boxShadow: 'var(--shadow-lg, 0 8px 24px rgba(0,0,0,0.3))',
        // Enter / leave animation
        opacity:   leaving ? 0 : mounted ? 1 : 0,
        transform: leaving
          ? 'translateY(6px) scale(0.97)'
          : mounted
          ? 'translateY(0) scale(1)'
          : 'translateY(10px) scale(0.97)',
        transition: 'opacity 180ms ease, transform 180ms ease',
        willChange: 'opacity, transform',
        pointerEvents: 'auto',
      }}
    >
      {/* Icon */}
      <span style={{ flexShrink: 0, marginTop: 1 }}>
        {ICON_MAP[type]}
      </span>

      {/* Message */}
      <p
        style={{
          flex: 1,
          fontSize: 13,
          lineHeight: 1.5,
          color: 'var(--text-primary)',
          margin: 0,
        }}
      >
        {message}
      </p>

      {/* Dismiss */}
      <button
        onClick={dismiss}
        aria-label="Dismiss notification"
        style={{
          flexShrink: 0,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '0 2px',
          fontSize: 16,
          lineHeight: 1,
          color: 'var(--text-muted)',
          transition: 'color 120ms',
          marginTop: -1,
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)' }}
      >
        ×
      </button>
    </div>
  )
}

// ─── Toast mount ──────────────────────────────────────────────────────────────

export default function ToastMount() {
  const toast     = useAppStore((s) => s.toast)
  const clearToast = useAppStore((s) => s.clearToast)

  if (!toast) return null

  return (
    <div
      aria-live="assertive"
      aria-atomic="true"
      style={{
        position: 'fixed',
        bottom: 20,
        right: 20,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        pointerEvents: 'none',
      }}
    >
      <ToastItem
        key={toast.message + toast.type}
        message={toast.message}
        type={toast.type}
        onClose={clearToast}
      />
    </div>
  )
}

// Named export for layouts that prefer an explicit name
export { ToastMount as ToastProvider }
