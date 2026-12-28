import { WarningAmber } from '@mui/icons-material'
import { List, Paper, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import FailingFeedRow from '@/components/feeds/FailingFeedRow'
import type { FailingFeedsProps } from '@/types/components'

const FailingFeeds = ({ feeds, now, isAdmin }: FailingFeedsProps) => {
  const t = useTranslations('feeds')

  return (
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
        {t('failingCount', { count: feeds.length })}
      </Typography>
      <List disablePadding>
        {feeds.map(feed => (
          <FailingFeedRow
            key={feed.id}
            feed={feed}
            now={now}
            isAdmin={isAdmin}
          />
        ))}
      </List>
    </Paper>
  )
}

export default FailingFeeds
