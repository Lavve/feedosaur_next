'use client'

import { useTranslations } from 'next-intl'
import { removeTarget } from '@/app/(app)/settings/notifications/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { RemoveTargetProps } from '@/types/components'

const RemoveTarget = ({ id }: RemoveTargetProps) => {
  const t = useTranslations('notifications')

  return (
    <ConfirmButton
      isInline
      label={t('delete')}
      title={t('deleteTitle')}
      text={t('deleteText')}
      action={() => removeTarget(id)}
    />
  )
}

export default RemoveTarget
