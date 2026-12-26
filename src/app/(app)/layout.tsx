import AppShell from '@/components/layout/AppShell'
import type { ChildrenProps } from '@/types/components'

const AppLayout = ({ children }: ChildrenProps) => (
  <AppShell>{children}</AppShell>
)

export default AppLayout
