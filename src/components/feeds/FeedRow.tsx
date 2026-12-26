import {
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { FeedRowProps } from '@/types/components'
import type { Subscription } from '@/types/feeds'
import { toQueryString } from '@/utils/articleQuery'
import { formatDuration } from '@/utils/dates'

const getNote = (subscription: Subscription, now: number) => {
  const { status, unreadCount, lastArticleAt } = subscription
  switch (status) {
    case 'failing':
      return { text: 'Failing', color: 'error' }
    case 'waiting':
      return { text: 'Waiting', color: 'secondary' }
    case 'quiet':
      return {
        text: `Quiet for ${formatDuration(now - (lastArticleAt ?? now))}`,
        color: 'warning',
      }
    case 'ok':
      return {
        text: unreadCount > 0 ? `${unreadCount} unread` : '',
        color: 'secondary',
      }
  }
}

const FeedRow = ({ subscription, now }: FeedRowProps) => {
  const { text, color } = getNote(subscription, now)
  return (
    <ListItem divider disablePadding>
      <ListItemButton
        component={NextLink}
        href={
          ROUTES.home +
          toQueryString({
            view: 'all',
            category: null,
            subscriptionId: subscription.id,
          })
        }
        disableGutters
        sx={{ minHeight: 48, gap: 2 }}
      >
        <ListItemText
          primary={subscription.title}
          slotProps={{ primary: { noWrap: true } }}
        />
        <Typography variant='body2' color={color} noWrap>
          {text}
        </Typography>
      </ListItemButton>
    </ListItem>
  )
}

export default FeedRow
