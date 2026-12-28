'use client'

import { useTranslations } from 'next-intl'
import { removeTemplate } from '@/app/(app)/settings/notifications/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { RemoveTemplateProps } from '@/types/components'

const RemoveTemplate = ({ id, filterCount }: RemoveTemplateProps) => {
  const t = useTranslations('notifications')

  return (
    <ConfirmButton
      label={t('deleteTemplate')}
      title={t('deleteTemplateTitle')}
      text={t('deleteTemplateText', { count: filterCount })}
      action={() => removeTemplate(id)}
    />
  )
}

export default RemoveTemplate
