'use client'

import { Button, ListItem, ListItemText } from '@mui/material'
import { useRetryFeed } from '@/hooks/feeds/useRetryFeed'
import type { FailingFeedRowProps } from '@/types/components'
import { formatDuration } from '@/utils/dates'

const FailingFeedRow = ({ feed, now }: FailingFeedRowProps) => {
  const { retry, isPending } = useRetryFeed(feed)
  const duration = formatDuration(now - (feed.failingSince ?? now))
  return (
    <ListItem disableGutters sx={{ gap: 2 }}>
      <ListItemText
        primary={feed.title}
        secondary={`${feed.errorMessage}, for ${duration}`}
        slotProps={{ primary: { noWrap: true } }}
      />
      <Button
        onClick={retry}
        loading={isPending}
        variant='outlined'
        color='error'
      >
        Retry
      </Button>
    </ListItem>
  )
}

export default FailingFeedRow
