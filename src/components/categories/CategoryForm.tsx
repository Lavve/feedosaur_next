'use client'

import { Alert, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import ColorPicker from '@/components/categories/ColorPicker'
import FeedPicker from '@/components/categories/FeedPicker'
import IconPicker from '@/components/categories/IconPicker'
import LimitedTextField from '@/components/ui/LimitedTextField'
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
    getOtherCategory,
  } = useCategoryForm(props)

  return (
    <Stack component='form' action={save} spacing={2.5}>
      {error && <Alert severity='error'>{error}</Alert>}
      <LimitedTextField
        label={t('name')}
        value={draft.name}
        maxLength={CATEGORY_NAME_MAX_LENGTH}
        onChange={({ target }) => change({ name: target.value })}
        helperText={willMerge && t('willMerge')}
        autoComplete='off'
        autoFocus={props.id === null}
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
          onChange={subscriptionIds => change({ subscriptionIds })}
        />
      )}
      <Button
        type='submit'
        variant='contained'
        loading={isPending}
        disabled={!canSave}
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('save')}
      </Button>
    </Stack>
  )
}

export default CategoryForm
