import Close from '@mui/icons-material/Close'
import Search from '@mui/icons-material/Search'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { FindFeedFieldProps } from '@/types/components'

const FindFeedField = ({
  value,
  onChange,
  onKeyDown,
  onClear,
}: FindFeedFieldProps) => {
  const t = useTranslations('feeds')
  return (
    <TextField
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      placeholder={t('search')}
      size='small'
      autoComplete='off'
      slotProps={{
        htmlInput: {
          'aria-label': t('search'),
          enterKeyHint: 'search',
          spellCheck: false,
        },
        input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Search />
            </InputAdornment>
          ),
          endAdornment: value && (
            <InputAdornment position='end'>
              <IconButton
                onClick={onClear}
                aria-label={t('searchClear')}
                edge='end'
              >
                <Close />
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default FindFeedField
