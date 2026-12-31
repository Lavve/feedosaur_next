'use client'

import { useTranslations } from 'next-intl'
import { removeFilter } from '@/app/(app)/(feeds)/filters/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { RemoveFilterProps } from '@/types/components'

const RemoveFilter = ({ id, returnTo }: RemoveFilterProps) => {
  const t = useTranslations('filters')

  return (
    <ConfirmButton
      label={t('delete')}
      title={t('deleteTitle')}
      text={t('deleteText')}
      action={() => removeFilter(id, returnTo)}
    />
  )
}

export default RemoveFilter
