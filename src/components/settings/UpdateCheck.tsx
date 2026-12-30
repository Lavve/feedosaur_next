'use client'

import { Box, Button, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useUpdateCheck } from '@/hooks/settings/useUpdateCheck'
import type { UpdateCheckProps } from '@/types/components'

const UpdateCheck = ({ waitMs, children }: UpdateCheckProps) => {
  const t = useTranslations('updates')
  const { check, isChecking, isWaiting } = useUpdateCheck(waitMs)

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography>{t('check')}</Typography>
        <Typography variant='caption' color='secondary' component='p'>
          {children}
        </Typography>
      </Box>
      <Button
        onClick={check}
        loading={isChecking}
        disabled={isWaiting}
        variant='outlined'
        sx={{ flexShrink: 0 }}
      >
        {t('checkNow')}
      </Button>
    </Box>
  )
}

export default UpdateCheck
