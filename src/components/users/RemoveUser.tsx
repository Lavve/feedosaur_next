'use client'

import { useTranslations } from 'next-intl'
import { removeUser } from '@/app/(app)/settings/users/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { ManagedUserProps } from '@/types/components'

const RemoveUser = ({ user }: ManagedUserProps) => {
  const t = useTranslations('users')

  return (
    <ConfirmButton
      label={t('delete')}
      title={t('deleteTitle', { name: user.name })}
      text={t('deleteText')}
      action={() => removeUser(user.id)}
    />
  )
}

export default RemoveUser
