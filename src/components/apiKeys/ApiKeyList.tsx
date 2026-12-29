'use client'

import { List } from '@mui/material'
import { useTranslations } from 'next-intl'
import ApiKeyRow from '@/components/apiKeys/ApiKeyRow'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useRemoveApiKey } from '@/hooks/apiKeys/useRemoveApiKey'
import type { ApiKeyListProps } from '@/types/components'

const ApiKeyList = ({ apiKeys }: ApiKeyListProps) => {
  const t = useTranslations('apiKeys')
  const { apiKey, isAsking, isPending, ask, cancel, confirm } =
    useRemoveApiKey()

  return (
    <>
      <List disablePadding>
        {apiKeys.map(item => (
          <ApiKeyRow
            key={item.id}
            apiKey={item}
            isPending={isPending}
            onRemove={ask}
          />
        ))}
      </List>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('removeTitle', { name: apiKey?.name ?? '' })}
        text={t('removeText')}
        confirmLabel={t('remove')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </>
  )
}

export default ApiKeyList
