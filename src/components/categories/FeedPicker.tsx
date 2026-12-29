import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  ListItemText,
  TextField,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedIcon from '@/components/feeds/FeedIcon'
import type { FeedPickerProps } from '@/types/components'

/** All of them are shown while the field is in use. */
const MAX_CLOSED_CHIPS = 5

const FeedPicker = ({
  feeds,
  getOtherCategory,
  chosen,
  help,
  onChange,
}: FeedPickerProps) => {
  const t = useTranslations('categories')
  const tCommon = useTranslations('common')

  return (
    <Autocomplete
      multiple
      disableClearable
      disableCloseOnSelect
      limitTags={MAX_CLOSED_CHIPS}
      getLimitTagsText={count => t('moreFeeds', { count })}
      options={feeds}
      value={feeds.filter(({ id }) => chosen.includes(id))}
      onChange={(_event, value) => onChange(value.map(({ id }) => id))}
      getOptionLabel={({ title }) => title}
      getOptionKey={({ id }) => id}
      noOptionsText={t('noFeedsFound')}
      openText={t('showFeeds')}
      closeText={tCommon('close')}
      renderInput={params => (
        <TextField
          {...params}
          label={t('feeds')}
          placeholder={t('chooseFeeds')}
          helperText={help}
        />
      )}
      renderValue={(value, getItemProps) =>
        value.map((feed, index) => {
          const { key, ...itemProps } = getItemProps({ index })
          return (
            <Chip
              key={key}
              {...itemProps}
              label={feed.title}
              icon={
                <Box sx={{ display: 'flex', pl: 0.5 }}>
                  <FeedIcon src={feed.icon} title={feed.title} />
                </Box>
              }
            />
          )
        })
      }
      renderOption={({ key, ...optionProps }, feed, { selected }) => {
        const other = getOtherCategory?.(feed)
        return (
          <li key={key} {...optionProps}>
            <Checkbox
              checked={selected}
              tabIndex={-1}
              disableRipple
              edge='start'
              aria-hidden
              sx={{ mr: 1, py: 0.5 }}
            />
            <FeedIcon src={feed.icon} title={feed.title} />
            <ListItemText
              primary={feed.title}
              secondary={other && t('movesFrom', { name: other })}
              sx={{ ml: 1.5, my: 0 }}
            />
          </li>
        )
      }}
    />
  )
}

export default FeedPicker
