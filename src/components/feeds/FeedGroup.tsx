import { SellOutlined } from '@mui/icons-material'
import { List, Typography } from '@mui/material'
import FeedRow from '@/components/feeds/FeedRow'
import type { FeedGroupProps } from '@/types/components'

const FeedGroup = ({ title, subscriptions, now }: FeedGroupProps) => (
  <section>
    {title && (
      <Typography
        component='h2'
        variant='subtitle1'
        color='primary'
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <SellOutlined sx={{ fontSize: '1.25rem' }} /> {title}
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
