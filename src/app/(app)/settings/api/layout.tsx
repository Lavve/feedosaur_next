import { redirect } from 'next/navigation'
import { ROUTES } from '@/constants/routes'
import { isFeatureOn } from '@/lib/db/features'
import type { ChildrenProps } from '@/types/components'

const ApiLayout = ({ children }: ChildrenProps) => {
  if (!isFeatureOn('api')) {
    redirect(ROUTES.settings)
  }

  return children
}

export default ApiLayout
