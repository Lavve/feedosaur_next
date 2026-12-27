import { Autocomplete } from '@mui/material'
import { useTranslations } from 'next-intl'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import type { CategoryFieldProps } from '@/types/components'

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
          <LimitedTextField
            {...params}
            value={value}
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            label={t('category')}
            helperText={t('categoryHelp')}
          />
        )}
      />
    </>
  )
}

export default CategoryField
