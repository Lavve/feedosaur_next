import { Close, Search } from '@mui/icons-material'
import { InputAdornment, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import TitledIconButton from '@/components/ui/TitledIconButton'
import type { SearchFieldProps } from '@/types/components'

const SearchField = ({
  label,
  value,
  onChange,
  onKeyDown,
  onClear,
  inputRef,
  maxLength,
  autoFocus,
  combobox,
}: SearchFieldProps) => {
  const t = useTranslations('common')

  return (
    <TextField
      value={value}
      onChange={onChange}
      onKeyDown={onKeyDown}
      inputRef={inputRef}
      placeholder={label}
      fullWidth
      autoFocus={autoFocus}
      autoComplete='off'
      slotProps={{
        htmlInput: {
          'aria-label': label,
          enterKeyHint: 'search',
          spellCheck: false,
          maxLength,
          ...combobox,
        },
        input: {
          startAdornment: (
            <InputAdornment position='start'>
              <Search />
            </InputAdornment>
          ),
          endAdornment: value && (
            <InputAdornment position='end'>
              <TitledIconButton onClick={onClear} title={t('clear')} edge='end'>
                <Close />
              </TitledIconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  )
}

export default SearchField
