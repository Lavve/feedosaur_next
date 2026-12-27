import {
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import { ROUTES } from '@/constants/routes'
import type { CategoryRowProps } from '@/types/components'

const CategoryRow = ({ category }: CategoryRowProps) => {
  const t = useTranslations('categories')

  return (
    <ListItem divider disablePadding>
      <ListItemButton href={ROUTES.editCategory(category.id)} sx={{ px: 1 }}>
        <ListItemIcon sx={{ minWidth: 40 }}>
          <CategoryIcon color={category.color} icon={category.icon} />
        </ListItemIcon>
        <ListItemText
          primary={category.name}
          secondary={t('feedCount', { count: category.feedCount })}
        />
      </ListItemButton>
    </ListItem>
  )
}

export default CategoryRow
