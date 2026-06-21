'use client'

import { useAppStore } from '@/lib/store'
import Topbar from './Topbar'
import Sidebar from './Sidebar'
import type { UserRole } from '@/lib/types'

interface AppShellProps {
  children: React.ReactNode
  role: UserRole
}

export default function AppShell({ children, role }: AppShellProps) {
  const delegatedMerchant = useAppStore((s) => s.delegatedMerchant)

  const bannerHeight  = delegatedMerchant ? 32 : 0
  const topbarHeight  = 56
  const totalTop      = bannerHeight + topbarHeight

  return (
    <div className="min-h-screen" style={{ background: 'var(--surface-0)' }}>
      <Topbar />
      <Sidebar role={role} />
      <main
        style={{
          marginLeft: 228,
          marginTop: totalTop,
          minHeight: `calc(100vh - ${totalTop}px)`,
          padding: '24px',
        }}
      >
        {children}
      </main>
    </div>
  )
}
