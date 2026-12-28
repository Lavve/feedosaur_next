import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedPicker from '@/components/categories/FeedPicker'
import CheckboxList from '@/components/ui/CheckboxList'
import { ARTICLE_SOURCES } from '@/constants/notifications'
import type { SourceFieldsProps } from '@/types/components'
import type { ArticleSource } from '@/types/notifications'

const SourceFields = ({
  feeds,
  categories,
  source,
  subscriptionIds,
  categoryIds,
  onChange,
}: SourceFieldsProps) => {
  const t = useTranslations('notifications')

  return (
    <>
      <TextField
        select
        label={t('from')}
        value={source}
        onChange={({ target }) =>
          onChange({ source: target.value as ArticleSource })
        }
      >
        {ARTICLE_SOURCES.map(item => (
          <MenuItem key={item} value={item}>
            {t(`articleSources.${item}`)}
          </MenuItem>
        ))}
      </TextField>
      {source === 'feeds' && (
        <FeedPicker
          feeds={feeds}
          chosen={subscriptionIds}
          help={subscriptionIds.length === 0 ? t('errors.noFeed') : undefined}
          onChange={ids => onChange({ subscriptionIds: ids })}
        />
      )}
      {source === 'categories' && (
        <CheckboxList
          label={t('categories')}
          items={categories}
          chosen={categoryIds}
          help={t(categories.length === 0 ? 'noCategories' : 'categoriesHelp')}
          error={null}
          onChange={ids => onChange({ categoryIds: ids })}
        />
      )}
    </>
  )
}

export default SourceFields
