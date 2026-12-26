'use client'

import { Alert, Button, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import ColorPicker from '@/components/categories/ColorPicker'
import FeedPicker from '@/components/categories/FeedPicker'
import IconPicker from '@/components/categories/IconPicker'
import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import { useCategoryForm } from '@/hooks/categories/useCategoryForm'
import type { CategoryFormProps } from '@/types/components'

const CategoryForm = (props: CategoryFormProps) => {
  const t = useTranslations('categories')
  const {
    draft,
    error,
    isPending,
    canSave,
    willMerge,
    save,
    change,
    toggleFeed,
    getOtherCategory,
  } = useCategoryForm(props)
  return (
    <Stack component='form' action={save} spacing={2.5}>
      {error && <Alert severity='error'>{error}</Alert>}
      <TextField
        label={t('name')}
        value={draft.name}
        onChange={({ target }) => change({ name: target.value })}
        helperText={willMerge && t('willMerge')}
        autoComplete='off'
        autoFocus={props.id === null}
        slotProps={{ htmlInput: { maxLength: CATEGORY_NAME_MAX_LENGTH } }}
      />
      <ColorPicker value={draft.color} onChange={color => change({ color })} />
      <IconPicker
        value={draft.icon}
        color={draft.color}
        onChange={icon => change({ icon })}
      />
      {props.feeds.length > 0 && (
        <FeedPicker
          feeds={props.feeds}
          getOtherCategory={getOtherCategory}
          chosen={draft.subscriptionIds}
          onToggle={toggleFeed}
        />
      )}
      <Button
        type='submit'
        variant='contained'
        loading={isPending}
        disabled={!canSave}
        sx={{
          alignSelf: { sm: 'flex-start' },
          // Always in sight, since the list of feeds can be long
          position: 'sticky',
          bottom: 16,
          zIndex: 1,
          '&.Mui-disabled': { backgroundColor: 'background.paper' },
        }}
      >
        {t('save')}
      </Button>
    </Stack>
  )
}

export default CategoryForm
