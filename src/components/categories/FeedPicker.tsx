import {
  Checkbox,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import type { FeedPickerProps } from '@/types/components'

const FeedPicker = ({
  feeds,
  getOtherCategory,
  chosen,
  onToggle,
}: FeedPickerProps) => {
  const t = useTranslations('categories')

  return (
    <div>
      <Typography>{t('feeds')}</Typography>
      <List dense disablePadding>
        {feeds.map(feed => {
          const other = getOtherCategory(feed)
          const labelId = `feed-${feed.id}`
          return (
            <ListItem key={feed.id} disablePadding>
              <ListItemButton
                component='label'
                sx={{ px: 1, py: 0, minHeight: 44 }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <Checkbox
                    edge='start'
                    checked={chosen.includes(feed.id)}
                    onChange={() => onToggle(feed.id)}
                    slotProps={{ input: { 'aria-labelledby': labelId } }}
                  />
                </ListItemIcon>
                <ListItemText
                  id={labelId}
                  primary={feed.title}
                  secondary={other && t('movesFrom', { name: other })}
                />
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>
    </div>
  )
}

export default FeedPicker
