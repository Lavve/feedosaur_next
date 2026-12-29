'use client'

import { Alert, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import UpdateProgress from '@/components/settings/UpdateProgress'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useUpdateNow } from '@/hooks/settings/useUpdateNow'
import type { UpdateNowProps } from '@/types/components'

const UpdateNow = ({ status }: UpdateNowProps) => {
  const t = useTranslations('updates')
  const { isAsking, ask, cancel, update, isRunning, step, elapsedMs, failure } =
    useUpdateNow(status)

  return (
    <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      {failure && (
        <Alert severity='error' variant='outlined'>
          {t(`failure.${failure}`)}
        </Alert>
      )}
      {isRunning ? (
        <UpdateProgress step={step} elapsedMs={elapsedMs} />
      ) : (
        <Button variant='contained' onClick={ask}>
          {t('updateNow')}
        </Button>
      )}
      <ConfirmDialog
        isOpen={isAsking}
        title={t('confirmTitle')}
        text={t('confirmText')}
        confirmLabel={t('updateNow')}
        isDanger={false}
        onCancel={cancel}
        onConfirm={update}
      />
    </Stack>
  )
}

export default UpdateNow
