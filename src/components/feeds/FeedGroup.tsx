import { SellOutlined } from '@mui/icons-material'
import { ButtonBase, List, Typography } from '@mui/material'
import FeedRow from '@/components/feeds/FeedRow'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { FeedGroupProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const FeedGroup = ({ category, title, subscriptions, now }: FeedGroupProps) => (
  <section>
    {title && (
      <Typography component='h2' variant='subtitle1' color='primary'>
        <ButtonBase
          component={NextLink}
          href={
            ROUTES.home +
            toQueryString({ view: 'unread', category, subscriptionId: null })
          }
          sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            gap: 1,
            minHeight: 44,
            font: 'inherit',
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          <SellOutlined sx={{ fontSize: '1.25rem' }} /> {title}
        </ButtonBase>
      </Typography>
    )}
    <List disablePadding>
      {subscriptions.map(subscription => (
        <FeedRow key={subscription.id} subscription={subscription} now={now} />
      ))}
    </List>
  </section>
)

export default FeedGroup
