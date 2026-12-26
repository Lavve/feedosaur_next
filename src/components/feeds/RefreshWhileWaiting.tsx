'use client'

import { LinearProgress, Stack, Typography } from '@mui/material'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import type { RefreshWhileWaitingProps } from '@/types/components'

const REFRESH_MS = 3000

/** Shown only while feeds are waiting, so the page stops refreshing by itself. */
const RefreshWhileWaiting = ({ count }: RefreshWhileWaitingProps) => {
  useAutoRefresh(REFRESH_MS)
  return (
    <Stack spacing={1} role='status'>
      <Typography variant='body2' color='secondary'>
        Fetching {count} {count === 1 ? 'feed' : 'feeds'} for the first time…
      </Typography>
      <LinearProgress aria-hidden />
    </Stack>
  )
}

export default RefreshWhileWaiting
