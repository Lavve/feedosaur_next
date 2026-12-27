import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import FeedIcon from '@/components/feeds/FeedIcon'
import { ROUTES } from '@/constants/routes'
import type { StatFeedRowProps } from '@/types/components'

const StatFeedRow = ({ feed, text }: StatFeedRowProps) => {
  const content = (
    <>
      <ListItemIcon sx={{ minWidth: 32 }}>
        <FeedIcon src={feed.icon} title={feed.title} size={20} />
      </ListItemIcon>
      <ListItemText
        primary={feed.title}
        secondary={text}
        slotProps={{ primary: { noWrap: true } }}
      />
    </>
  )

  return feed.subscriptionId === null ? (
    <ListItem sx={{ px: 1 }}>{content}</ListItem>
  ) : (
    <ListItem disablePadding>
      <ListItemButton
        href={ROUTES.editFeed(feed.subscriptionId)}
        sx={{ px: 1 }}
      >
        {content}
      </ListItemButton>
    </ListItem>
  )
}

export default StatFeedRow
