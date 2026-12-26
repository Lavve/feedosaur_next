import { Autocomplete, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { CategoryFieldProps } from '@/types/components'

/** Choose a category or write a new one. */
const CategoryField = ({ categories, value, onChange }: CategoryFieldProps) => {
  const t = useTranslations('feeds')
  return (
    <>
      <input type='hidden' name='category' value={value} />
      <Autocomplete
        freeSolo
        options={categories}
        inputValue={value}
        onInputChange={onChange}
        renderInput={params => (
          <TextField
            {...params}
            label={t('category')}
            helperText={t('categoryHelp')}
          />
        )}
      />
    </>
  )
}

export default CategoryField
