'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/lib/store'

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((s) => s.theme)

  // Sync Zustand theme → <html data-theme>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Apply persisted theme on first paint to avoid flash
  useEffect(() => {
    const stored = localStorage.getItem('prmm-next-prefs')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        if (parsed?.state?.theme) {
          document.documentElement.setAttribute('data-theme', parsed.state.theme)
        }
      } catch {
        // ignore malformed storage
      }
    }
  }, [])

  return <>{children}</>
}
