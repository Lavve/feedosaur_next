import { ListItem, ListItemButton, ListItemText } from '@mui/material'
import EditFeedButton from '@/components/feeds/EditFeedButton'
import FeedIcon from '@/components/feeds/FeedIcon'
import FeedStatusChip from '@/components/feeds/FeedStatusChip'
import RefetchFeedButton from '@/components/feeds/RefetchFeedButton'
import ResumeFeedButton from '@/components/feeds/ResumeFeedButton'
import type { FeedRowProps } from '@/types/components'
import { getFeedArticlesPath } from '@/utils/articleQuery'

const FeedRow = ({ subscription, now }: FeedRowProps) => {
  const isPaused = subscription.status === 'paused'
  const FetchButton = isPaused ? ResumeFeedButton : RefetchFeedButton

  return (
    <ListItem
      divider
      disablePadding
      // MUI only leaves room for one button
      sx={{
        '& > .MuiListItemButton-root': { pr: 11 },
        '& > .MuiListItemSecondaryAction-root': {
          display: 'flex',
          gap: 1,
          right: 0,
        },
      }}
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
        <FeedStatusChip subscription={subscription} now={now} />
      </ListItemButton>
    </ListItem>
  )
}

export default FeedRow
