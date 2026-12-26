import { ListSubheader, MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { PlaceFieldProps } from '@/types/components'

const ALL = 'all'
const VALUE = /^(category|feed)-(\d+)$/

/** The menu has a color of its own. */
const SUBHEADER = { backgroundColor: 'transparent' }

const getValue = (categoryId: number | null, subscriptionId: number | null) => {
  if (categoryId !== null) {
    return `category-${categoryId}`
  }
  return subscriptionId === null ? ALL : `feed-${subscriptionId}`
}

/** All feeds, a category or one feed. */
const PlaceField = ({
  places: { categories, feeds },
  subscriptionId,
  categoryId,
  onChange,
}: PlaceFieldProps) => {
  const t = useTranslations('filters')

  const handleChange = (value: string) => {
    const [, kind, id] = VALUE.exec(value) ?? []
    onChange({
      categoryId: kind === 'category' ? Number(id) : null,
      subscriptionId: kind === 'feed' ? Number(id) : null,
    })
  }

  return (
    <TextField
      select
      label={t('feed')}
      value={getValue(categoryId, subscriptionId)}
      onChange={({ target }) => handleChange(target.value)}
    >
      <MenuItem value={ALL}>{t('allFeeds')}</MenuItem>
      {categories.length > 0 && (
        <ListSubheader disableSticky sx={SUBHEADER}>
          {t('categories')}
        </ListSubheader>
      )}
      {categories.map(({ id, name }) => (
        <MenuItem key={`category-${id}`} value={`category-${id}`}>
          {name}
        </MenuItem>
      ))}
      <ListSubheader disableSticky sx={SUBHEADER}>
        {t('feeds')}
      </ListSubheader>
      {feeds.map(({ id, title }) => (
        <MenuItem key={`feed-${id}`} value={`feed-${id}`}>
          {title}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default PlaceField
