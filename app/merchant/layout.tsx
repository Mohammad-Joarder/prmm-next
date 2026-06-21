import AppShell from '@/components/layout/AppShell'

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  return <AppShell role="merchant">{children}</AppShell>
}
