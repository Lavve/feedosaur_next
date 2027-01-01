import { ListItem, ListItemButton, ListItemText } from '@mui/material'
import EditFeedButton from '@/components/feeds/EditFeedButton'
import FeedIcon from '@/components/feeds/FeedIcon'
import FeedStatusChip from '@/components/feeds/FeedStatusChip'
import ResumeFeedButton from '@/components/feeds/ResumeFeedButton'
import type { FeedRowProps } from '@/types/components'
import { getFeedArticlesPath } from '@/utils/articleQuery'

const FeedRow = ({ subscription, now }: FeedRowProps) => {
  const isPaused = subscription.status === 'paused'

  return (
    <ListItem
      divider
      disablePadding
      sx={{
        '& > .MuiListItemButton-root': { pr: isPaused ? 11 : 5.5 },
        '& > .MuiListItemSecondaryAction-root': {
          display: 'flex',
          gap: 1,
          right: 0,
        },
      }}
      secondaryAction={
        <>
          {isPaused && (
            <ResumeFeedButton id={subscription.id} title={subscription.title} />
          )}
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
        <FeedStatusChip subscription={subscription} now={now} />
      </ListItemButton>
    </ListItem>
  )
}

export default FeedRow
