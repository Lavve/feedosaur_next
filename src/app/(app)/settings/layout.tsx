import SideNavLayout from '@/components/layout/SideNavLayout'
import { requireUser } from '@/lib/auth/session'
import { getSettingsNav } from '@/lib/nav/getSettingsNav'
import type { ChildrenProps } from '@/types/components'

const SettingsLayout = async ({ children }: ChildrenProps) => (
  <SideNavLayout id='settings' {...(await getSettingsNav(await requireUser()))}>
    {children}
  </SideNavLayout>
)

export default SettingsLayout
