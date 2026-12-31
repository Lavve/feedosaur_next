'use client'

import { LabelOutlined } from '@mui/icons-material'
import { Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedPicker from '@/components/categories/FeedPicker'
import LookPicker from '@/components/categories/LookPicker'
import RemoveCategory from '@/components/categories/RemoveCategory'
import PlaceFilters from '@/components/filters/PlaceFilters'
import SettingGroup from '@/components/settings/SettingGroup'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { CATEGORY_NAME_MAX_LENGTH } from '@/constants/categories'
import { useCategoryForm } from '@/hooks/categories/useCategoryForm'
import type { CategoryFormProps } from '@/types/components'

const CategoryForm = (props: CategoryFormProps) => {
  const t = useTranslations('categories')
  const tCommon = useTranslations('common')
  const {
    draft,
    error,
    isPending,
    canSave,
    willMerge,
    isAsking,
    cancel,
    save,
    handleSubmit,
    change,
    getOtherCategory,
  } = useCategoryForm(props)

  return (
    <Stack component='form' onSubmit={handleSubmit} spacing={2}>
      <SettingGroup
        icon={<LabelOutlined />}
        title={props.category && tCommon('general')}
      >
        <Stack direction='row' spacing={1}>
          <LookPicker color={draft.color} icon={draft.icon} onChange={change} />
          <LimitedTextField
            label={t('name')}
            value={draft.name}
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            onChange={({ target }) => change({ name: target.value })}
            helperText={willMerge && t('willMerge')}
            autoComplete='off'
            autoFocus={props.id === null}
            fullWidth
          />
        </Stack>
        {props.feeds.length > 0 && (
          <FeedPicker
            feeds={props.feeds}
            getOtherCategory={getOtherCategory}
            chosen={draft.subscriptionIds}
            onChange={subscriptionIds => change({ subscriptionIds })}
          />
        )}
      </SettingGroup>
      {props.category && props.filters && (
        <PlaceFilters
          from='category'
          id={props.category.id}
          filters={props.filters}
        />
      )}
      <FormActions
        error={error}
        start={props.category && <RemoveCategory category={props.category} />}
      >
        <Button
          type='submit'
          variant='contained'
          loading={isPending}
          disabled={!canSave}
        >
          {t('save')}
        </Button>
      </FormActions>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('mergeTitle')}
        text={t('mergeText', { name: draft.name.trim() })}
        confirmLabel={t('merge')}
        onCancel={cancel}
        onConfirm={save}
      />
    </Stack>
  )
}

export default CategoryForm
