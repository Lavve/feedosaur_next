import {
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import EditFeedButton from '@/components/feeds/EditFeedButton'
import FeedIcon from '@/components/feeds/FeedIcon'
import RefetchFeedButton from '@/components/feeds/RefetchFeedButton'
import ResumeFeedButton from '@/components/feeds/ResumeFeedButton'
import { useTimeText } from '@/hooks/useTimeText'
import type { FeedRowProps } from '@/types/components'
import { getFeedArticlesPath } from '@/utils/articleQuery'

const COLORS = {
  paused: 'secondary',
  failing: 'error',
  waiting: 'secondary',
  quiet: 'warning',
  ok: 'secondary',
} as const

const FeedRow = ({ subscription, now }: FeedRowProps) => {
  const t = useTranslations('feeds')
  const { formatDuration } = useTimeText()
  const { status, unreadCount, lastArticleAt } = subscription
  const isPaused = status === 'paused'
  const FetchButton = isPaused ? ResumeFeedButton : RefetchFeedButton
  const notes = {
    paused: () => t('paused'),
    failing: () => t('failing'),
    waiting: () => t('waiting'),
    quiet: () =>
      t('quietFor', { duration: formatDuration(now - (lastArticleAt ?? now)) }),
    ok: () => (unreadCount > 0 ? t('unreadCount', { count: unreadCount }) : ''),
  }

  return (
    <ListItem
      divider
      disablePadding
      // MUI only leaves room for one button
      sx={{ '& > .MuiListItemButton-root': { pr: 11 } }}
      secondaryAction={
        <>
          <FetchButton id={subscription.id} title={subscription.title} />
          <EditFeedButton id={subscription.id} title={subscription.title} />
        </>
      }
    >
      <ListItemButton
        href={getFeedArticlesPath(subscription.id)}
        disableGutters
        sx={{
          minHeight: 48,
          gap: 1.5,
          px: 1,
          opacity: isPaused ? 0.6 : 1,
        }}
      >
        <FeedIcon src={subscription.icon} title={subscription.title} />
        <ListItemText
          primary={subscription.title}
          slotProps={{ primary: { noWrap: true } }}
        />
        <Typography
          variant='body2'
          color={COLORS[status]}
          noWrap
          sx={{ flexShrink: 0 }}
        >
          {notes[status]()}
        </Typography>
      </ListItemButton>
    </ListItem>
  )
}

export default FeedRow
