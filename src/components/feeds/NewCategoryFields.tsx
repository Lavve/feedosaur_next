import { Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import LookPicker from '@/components/categories/LookPicker'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import type { NewCategoryFieldsProps } from '@/types/components'

const NewCategoryFields = ({
  categories,
  value,
  onChange,
  nameRef,
}: NewCategoryFieldsProps) => {
  const t = useTranslations('categories')
  const name = value.name.trim().toLowerCase()
  const exists = categories.some(
    category => category.name.toLowerCase() === name
  )

  return (
    <Stack direction='row' spacing={1}>
      <LookPicker
        color={value.color}
        icon={value.icon}
        onChange={look => onChange({ ...value, ...look })}
      />
      <LimitedTextField
        label={t('newName')}
        value={value.name}
        maxLength={CATEGORY_NAME_MAX_LENGTH}
        onChange={({ target }) => onChange({ ...value, name: target.value })}
        helperText={exists && t('alreadyExists')}
        autoComplete='off'
        inputRef={nameRef}
        fullWidth
      />
    </Stack>
  )
}

export default NewCategoryFields
