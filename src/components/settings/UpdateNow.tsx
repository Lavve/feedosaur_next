'use client'

import { Alert, Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import UpdateDialog from '@/components/settings/UpdateDialog'
import { useUpdateNow } from '@/hooks/settings/useUpdateNow'
import type { UpdateNowProps } from '@/types/components'

const UpdateNow = ({ status }: UpdateNowProps) => {
  const t = useTranslations('updates')
  const { isAsking, ask, cancel, update, isRunning, failure } =
    useUpdateNow(status)

  return (
    <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      {failure && (
        <Alert severity='error' variant='outlined'>
          {t(`failure.${failure}`)}
        </Alert>
      )}
      <Button variant='contained' onClick={ask} loading={isRunning}>
        {t('updateNow')}
      </Button>
      <UpdateDialog isOpen={isAsking} onClose={cancel} onConfirm={update} />
      <Typography variant='body2' color='secondary' role='status'>
        {isRunning && t('updating')}
      </Typography>
    </Stack>
  )
}

export default UpdateNow
