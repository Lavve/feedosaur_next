import { Checkbox, FormControlLabel, List, Typography } from '@mui/material'
import CategoryIcon from '@/components/categories/CategoryIcon'
import CategoryOption from '@/components/feeds/CategoryOption'
import FeedSelectRow from '@/components/feeds/FeedSelectRow'
import type { FeedSelectGroupProps } from '@/types/components'

const FeedSelectGroup = ({
  group,
  title,
  now,
  chosen,
  onToggle,
  onToggleMany,
}: FeedSelectGroupProps) => {
  const ids = group.subscriptions.map(({ id }) => id)
  const count = ids.filter(id => chosen.includes(id)).length

  return (
    <section>
      {title && (
        <Typography component='h2' variant='subtitle1' color='primary'>
          <FormControlLabel
            control={
              <Checkbox
                checked={count === ids.length}
                indeterminate={count > 0 && count < ids.length}
                onChange={() => onToggleMany(ids)}
                sx={{ p: 0, mr: 1.5 }}
              />
            }
            label={
              <CategoryOption
                icon={<CategoryIcon color={group.color} icon={group.icon} />}
                name={title}
              />
            }
            sx={{ mx: 0, pl: 1, minHeight: 44 }}
          />
        </Typography>
      )}
      <List disablePadding>
        {group.subscriptions.map(subscription => (
          <FeedSelectRow
            key={subscription.id}
            subscription={subscription}
            now={now}
            isChosen={chosen.includes(subscription.id)}
            onToggle={onToggle}
          />
        ))}
      </List>
    </section>
  )
}

export default FeedSelectGroup
