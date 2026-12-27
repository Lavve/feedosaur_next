'use client'

import { useTranslations } from 'next-intl'
import { removeCategory } from '@/app/(app)/(feeds)/categories/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { RemoveCategoryProps } from '@/types/components'

const RemoveCategory = ({ category }: RemoveCategoryProps) => {
  const t = useTranslations('categories')

  return (
    <ConfirmButton
      label={t('delete')}
      title={t('deleteTitle', { name: category.name })}
      text={t('deleteText')}
      action={() => removeCategory(category.id)}
    />
  )
}

export default RemoveCategory
