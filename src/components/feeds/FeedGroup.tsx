import { EditOutlined } from '@mui/icons-material'
import { Box, ButtonBase, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import FeedRow from '@/components/feeds/FeedRow'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { ROUTES } from '@/constants/routes'
import type { FeedGroupProps } from '@/types/components'
import { toQueryString } from '@/utils/articleQuery'

const FeedGroup = ({ group, title, now }: FeedGroupProps) => {
  const t = useTranslations('categories')
  const { category, color, icon, subscriptions } = group

  return (
    <section>
      {title && (
        <Box data-row sx={{ display: 'flex', alignItems: 'center' }}>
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
            <TitledIconButton
              color='tinted'
              href={ROUTES.editCategory(category)}
              title={t('editNamed', { name: title })}
            >
              <EditOutlined fontSize='small' />
            </TitledIconButton>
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
