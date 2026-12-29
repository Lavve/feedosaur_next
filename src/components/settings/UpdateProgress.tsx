import { Box, LinearProgress, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { MINUTE_MS, SECOND_MS } from '@/constants/time'
import { useElapsedTime } from '@/hooks/useElapsedTime'
import type { UpdateProgressProps } from '@/types/components'

const PERCENT_BY_STEP = {
  getting: { value: 0, valueBuffer: 5 },
  installing: { value: 5, valueBuffer: 20 },
  building: { value: 20, valueBuffer: 60 },
  restarting: null,
}

const UpdateProgress = ({ step, elapsedMs }: UpdateProgressProps) => {
  const t = useTranslations('updates')
  const elapsed = useElapsedTime(elapsedMs)
  const bar = step && PERCENT_BY_STEP[step]

  return (
    <Stack spacing={1} sx={{ width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
        <Typography role='status' sx={{ fontWeight: 600 }}>
          {step ? t(`steps.${step}`) : t('updating')}
        </Typography>
        <Typography
          color='secondary'
          aria-hidden
          sx={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}
        >
          {t('elapsed', {
            minutes: Math.floor(elapsed / MINUTE_MS),
            seconds: Math.floor((elapsed % MINUTE_MS) / SECOND_MS),
          })}
        </Typography>
      </Box>
      <LinearProgress
        aria-hidden
        variant={bar ? 'buffer' : 'indeterminate'}
        {...bar}
        sx={{
          borderRadius: 1,
          '@media (prefers-reduced-motion: reduce)': {
            '& .MuiLinearProgress-dashed': { animation: 'none' },
          },
        }}
      />
      <Typography variant='body2' color='secondary'>
        {t(step === 'restarting' ? 'restartingHelp' : 'updatingHelp')}
      </Typography>
    </Stack>
  )
}

export default UpdateProgress
