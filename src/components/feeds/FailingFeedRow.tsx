'use client'

import { Button, ListItem, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import EditFeedButton from '@/components/feeds/EditFeedButton'
import { useRefetchFeed } from '@/hooks/feeds/useRefetchFeed'
import { useTimeText } from '@/hooks/useTimeText'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { FailingFeedRowProps } from '@/types/components'

const FailingFeedRow = ({ feed, now, isAdmin }: FailingFeedRowProps) => {
  const t = useTranslations('feeds')
  const tErrors = useTranslations('feedErrors')
  const { formatDuration } = useTimeText()
  const { refetch, isPending, isWaiting } = useRefetchFeed(feed)
  const duration = formatDuration(now - (feed.failingSince ?? now))

  return (
    <ListItem disableGutters sx={{ gap: 1 }}>
      <ListItemText
        primary={feed.title}
        secondary={t('failingFor', {
          reason: getFeedErrorText(tErrors, feed.errorCode, isAdmin),
          duration,
        })}
        slotProps={{ primary: { noWrap: true } }}
      />
      <Button
        onClick={refetch}
        loading={isPending}
        disabled={isWaiting}
        variant='outlined'
        color='error'
        sx={{ flexShrink: 0 }}
      >
        {t('retry')}
      </Button>
      <EditFeedButton id={feed.id} title={feed.title} />
    </ListItem>
  )
}

export default FailingFeedRow
