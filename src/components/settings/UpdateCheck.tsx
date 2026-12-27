'use client'

import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useUpdateCheck } from '@/hooks/settings/useUpdateCheck'
import type { UpdateCheckProps } from '@/types/components'

const UpdateCheck = ({ text, waitMs }: UpdateCheckProps) => {
  const t = useTranslations('updates')
  const { check, isChecking, isWaiting } = useUpdateCheck(waitMs)

  return (
    <Stack
      direction='row'
      sx={{ alignItems: 'center', flexWrap: 'wrap', columnGap: 2, rowGap: 1 }}
    >
      <Button
        onClick={check}
        loading={isChecking}
        disabled={isWaiting}
        variant='outlined'
      >
        {t('check')}
      </Button>
      <Typography variant='body2' color='secondary'>
        {text}
      </Typography>
    </Stack>
  )
}

export default UpdateCheck
