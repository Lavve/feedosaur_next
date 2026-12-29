import { Add } from '@mui/icons-material'
import { MenuItem, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useRef } from 'react'
import CategoryIcon from '@/components/categories/CategoryIcon'
import CategoryOption from '@/components/feeds/CategoryOption'
import NewCategoryFields from '@/components/feeds/NewCategoryFields'
import type { CategoryFieldProps } from '@/types/components'
import { toCategoryChoice } from '@/utils/toCategoryChoice'

const NONE = 'none'
const NEW = 'new'

const CategoryField = ({ categories, value, onChange }: CategoryFieldProps) => {
  const t = useTranslations('feeds')
  const tCategories = useTranslations('categories')
  const nameRef = useRef<HTMLInputElement>(null)
  const chosen = categories.find(({ name }) => name === value.name)

  const handleChoice = (choice: string) => {
    if (choice === NEW) {
      onChange({ ...toCategoryChoice(null), isNew: true })
      return
    }
    const category = categories.find(({ id }) => String(id) === choice)
    onChange(toCategoryChoice(category?.name ?? null))
  }

  return (
    <Stack spacing={2}>
      <input type='hidden' name='category' value={value.name} />
      <input type='hidden' name='categoryColor' value={value.color ?? ''} />
      <input type='hidden' name='categoryIcon' value={value.icon ?? ''} />
      <TextField
        select
        label={t('category')}
        value={value.isNew ? NEW : String(chosen?.id ?? NONE)}
        onChange={({ target }) => handleChoice(target.value)}
        slotProps={{
          select: {
            MenuProps: {
              slotProps: {
                // The list takes the focus back when it starts to close
                transition: { onExited: () => nameRef.current?.focus() },
              },
            },
          },
        }}
      >
        <MenuItem value={NONE}>{t('noCategory')}</MenuItem>
        {categories.map(({ id, name, color, icon }) => (
          <MenuItem key={id} value={String(id)}>
            <CategoryOption
              icon={<CategoryIcon color={color} icon={icon} />}
              name={name}
            />
          </MenuItem>
        ))}
        <MenuItem value={NEW}>
          <CategoryOption
            icon={<Add sx={{ fontSize: 20 }} />}
            name={tCategories('newTitle')}
          />
        </MenuItem>
      </TextField>
      {value.isNew && (
        <NewCategoryFields
          categories={categories}
          value={value}
          onChange={onChange}
          nameRef={nameRef}
        />
      )}
    </Stack>
  )
}

export default CategoryField
