import {
  FormControlLabel,
  Paper,
  Radio,
  Stack,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { memo } from 'react'
import type { FeedCandidateOptionProps } from '@/types/components'

const FeedCandidateOption = ({
  candidate,
  isOnly,
}: FeedCandidateOptionProps) => {
  const t = useTranslations('feeds')
  const { url, title, latestTitles, articleCount, isSubscribed } = candidate
  return (
    <Paper variant='outlined' sx={{ px: 2, py: 1.5, mb: 1 }}>
      <FormControlLabel
        value={url}
        disabled={isSubscribed}
        control={
          <Radio sx={{ display: isOnly ? 'none' : undefined, mt: -1 }} />
        }
        sx={{ alignItems: 'flex-start', m: 0, width: '100%' }}
        slotProps={{ typography: { component: 'div', sx: { minWidth: 0 } } }}
        label={
          <Stack spacing={0.5}>
            <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
            <Typography
              variant='body2'
              color='secondary'
              sx={{ overflowWrap: 'anywhere' }}
            >
              {isSubscribed
                ? t('alreadyAdded')
                : t('candidateInfo', { url, count: articleCount })}
            </Typography>
            {latestTitles.map(latest => (
              <Typography key={latest} variant='body2' noWrap>
                {latest}
              </Typography>
            ))}
          </Stack>
        }
      />
    </Paper>
  )
}

export default memo(FeedCandidateOption)
