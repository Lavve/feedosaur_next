import { redirect } from 'next/navigation'
import { ROUTES } from '@/constants/routes'
import { isFeatureOn } from '@/lib/db/features'
import type { ChildrenProps } from '@/types/components'

const NotificationsLayout = ({ children }: ChildrenProps) => {
  if (!isFeatureOn('notifications')) {
    redirect(ROUTES.settings)
  }

  return children
}

export default NotificationsLayout
