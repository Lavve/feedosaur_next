'use client'

import { LinearProgress, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import type { RefreshWhileWaitingProps } from '@/types/components'

const REFRESH_MS = 3000

/** Shown only while feeds are waiting, so the page stops refreshing by itself. */
const RefreshWhileWaiting = ({ count }: RefreshWhileWaitingProps) => {
  const t = useTranslations('feeds')
  useAutoRefresh(REFRESH_MS)
  return (
    <Stack spacing={1} role='status'>
      <Typography variant='body2' color='secondary'>
        {t('fetchingFirst', { count })}
      </Typography>
      <LinearProgress aria-hidden />
    </Stack>
  )
}

export default RefreshWhileWaiting
