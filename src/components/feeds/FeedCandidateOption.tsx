import {
  FormControlLabel,
  Paper,
  Radio,
  Stack,
  Typography,
} from '@mui/material'
import { memo } from 'react'
import type { FeedCandidateOptionProps } from '@/types/components'

const FeedCandidateOption = ({
  candidate,
  isOnly,
}: FeedCandidateOptionProps) => {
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
                ? 'You already have this feed'
                : `${url} · ${articleCount} ${articleCount === 1 ? 'article' : 'articles'}`}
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
