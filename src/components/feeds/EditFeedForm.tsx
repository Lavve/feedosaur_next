'use client'

import { Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryField from '@/components/feeds/CategoryField'
import FullArticlesField from '@/components/feeds/FullArticlesField'
import RemoveFeed from '@/components/feeds/RemoveFeed'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import {
  FEED_NAME_MAX_LENGTH,
  FETCH_INTERVALS_MINUTES,
} from '@/constants/feeds'
import { useEditFeed } from '@/hooks/feeds/useEditFeed'
import { useTimeText } from '@/hooks/useTimeText'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { EditFeedFormProps } from '@/types/components'

const EditFeedForm = ({
  feed,
  categories,
  returnTo,
  isAdmin,
  children,
}: EditFeedFormProps) => {
  const t = useTranslations('feeds')
  const tErrors = useTranslations('feedErrors')
  const { formatInterval } = useTimeText()
  const {
    state,
    formAction,
    handleSubmit,
    isAsking,
    cancel,
    confirm,
    isPending,
    values,
    category,
    setCategory,
    canSave,
    handleChange,
    handleSwitch,
  } = useEditFeed(feed)

  return (
    <Stack
      component='form'
      action={formAction}
      onSubmit={handleSubmit}
      spacing={2.5}
    >
      <input type='hidden' name='id' value={feed.id} />
      <input type='hidden' name='returnTo' value={returnTo} />
      <LimitedTextField
        name='title'
        label={t('name')}
        value={values.title}
        maxLength={FEED_NAME_MAX_LENGTH}
        onChange={handleChange}
        placeholder={feed.feedTitle}
        helperText={t('nameHelp')}
        autoComplete='off'
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        name='address'
        label={t('address')}
        value={values.address}
        onChange={handleChange}
        helperText={t('addressHelp')}
        autoComplete='off'
        slotProps={{ htmlInput: { inputMode: 'url', autoCapitalize: 'none' } }}
      />
      <TextField
        name='site'
        label={t('site')}
        value={values.site}
        onChange={handleChange}
        placeholder={feed.feedSiteUrl}
        helperText={t('siteHelp')}
        autoComplete='off'
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: { inputMode: 'url', autoCapitalize: 'none' },
        }}
      />
      <CategoryField
        categories={categories}
        value={category}
        onChange={setCategory}
      />
      <TextField
        select
        name='interval'
        label={t('interval')}
        value={values.interval}
        onChange={handleChange}
        helperText={t('intervalHelp')}
        slotProps={{
          inputLabel: { shrink: true },
          select: { displayEmpty: true },
        }}
      >
        <MenuItem value=''>{t('automatic')}</MenuItem>
        {FETCH_INTERVALS_MINUTES.map(minutes => (
          <MenuItem key={minutes} value={String(minutes)}>
            {formatInterval(minutes)}
          </MenuItem>
        ))}
      </TextField>
      {feed.fullArticles && (
        <FullArticlesField
          isOn={values.fullArticles === 'on'}
          reason={
            feed.fullArticles.isOn && feed.fullArticles.errorCode !== null
              ? getFeedErrorText(tErrors, feed.fullArticles.errorCode, isAdmin)
              : null
          }
          onChange={handleSwitch}
        />
      )}
      {children}
      <FormActions error={state.error} start={<RemoveFeed feed={feed} />}>
        <Button
          type='submit'
          variant='contained'
          loading={isPending}
          disabled={!canSave}
        >
          {t('saveFeed')}
        </Button>
      </FormActions>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('moveTitle')}
        text={t('moveText')}
        confirmLabel={t('move')}
        onCancel={cancel}
        onConfirm={confirm}
      />
    </Stack>
  )
}

export default EditFeedForm
