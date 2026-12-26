import EditOutlined from '@mui/icons-material/EditOutlined'
import { Box, ButtonBase, IconButton, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import FeedRow from '@/components/feeds/FeedRow'
import { ROUTES } from '@/constants/routes'
import type { FeedGroupProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const FeedGroup = ({ group, title, now }: FeedGroupProps) => {
  const t = useTranslations('categories')
  const { category, color, icon, subscriptions } = group
  return (
    <section>
      {title && (
        // The button is in line with the ones of the feeds below
        <Box sx={{ display: 'flex', alignItems: 'center', pr: 0.5 }}>
          <Typography
            component='h2'
            variant='subtitle1'
            color='primary'
            sx={{ flex: 1, minWidth: 0 }}
          >
            <ButtonBase
              href={
                ROUTES.home +
                toQueryString({
                  view: 'unread',
                  category,
                  subscriptionId: null,
                })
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
              <CategoryIcon color={color} icon={icon} /> {title}
            </ButtonBase>
          </Typography>
          {category !== 'none' && (
            <IconButton
              href={ROUTES.editCategory(category)}
              aria-label={t('editNamed', { name: title })}
            >
              <EditOutlined fontSize='small' />
            </IconButton>
          )}
        </Box>
      )}
      <List disablePadding>
        {subscriptions.map(subscription => (
          <FeedRow
            key={subscription.id}
            subscription={subscription}
            now={now}
          />
        ))}
      </List>
    </section>
  )
}

export default FeedGroup
