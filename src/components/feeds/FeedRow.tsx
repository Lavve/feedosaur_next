import {
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import { useTimeText } from '@/hooks/useTimeText'
import type { FeedRowProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const COLORS = {
  failing: 'error',
  waiting: 'secondary',
  quiet: 'warning',
  ok: 'secondary',
} as const

const FeedRow = ({ subscription, now }: FeedRowProps) => {
  const t = useTranslations('feeds')
  const { formatDuration } = useTimeText()
  const { status, unreadCount, lastArticleAt } = subscription
  const notes = {
    failing: () => t('failing'),
    waiting: () => t('waiting'),
    quiet: () =>
      t('quietFor', { duration: formatDuration(now - (lastArticleAt ?? now)) }),
    ok: () => (unreadCount > 0 ? t('unreadCount', { count: unreadCount }) : ''),
  }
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
        sx={{ minHeight: 48, gap: 2, px: 1 }}
      >
        <ListItemText
          primary={subscription.title}
          slotProps={{ primary: { noWrap: true } }}
        />
        <Typography variant='body2' color={COLORS[status]} noWrap>
          {notes[status]()}
        </Typography>
      </ListItemButton>
    </ListItem>
  )
}

export default FeedRow
