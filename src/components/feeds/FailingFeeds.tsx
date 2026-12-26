import WarningAmber from '@mui/icons-material/WarningAmber'
import { List, Paper, Typography } from '@mui/material'
import FailingFeedRow from '@/components/feeds/FailingFeedRow'
import type { FailingFeedsProps } from '@/types/components'

const FailingFeeds = ({ feeds, now }: FailingFeedsProps) => (
  <Paper
    component='section'
    variant='outlined'
    sx={{
      px: 2,
      pt: 1.5,
      borderColor: 'error.main',
      backgroundColor:
        'color-mix(in srgb, var(--mui-palette-error-main) 12%, transparent)',
    }}
  >
    <Typography
      component='h2'
      variant='subtitle1'
      color='error'
      sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}
    >
      <WarningAmber fontSize='small' />
      {feeds.length === 1
        ? '1 feed is failing'
        : `${feeds.length} feeds are failing`}
    </Typography>
    <List disablePadding>
      {feeds.map(feed => (
        <FailingFeedRow key={feed.id} feed={feed} now={now} />
      ))}
    </List>
  </Paper>
)

export default FailingFeeds
