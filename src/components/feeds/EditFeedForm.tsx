'use client'

import { RssFeedOutlined, SyncOutlined } from '@mui/icons-material'
import { Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryField from '@/components/feeds/CategoryField'
import FetchFeedNow from '@/components/feeds/FetchFeedNow'
import FullArticlesField from '@/components/feeds/FullArticlesField'
import PauseFeed from '@/components/feeds/PauseFeed'
import RemoveFeed from '@/components/feeds/RemoveFeed'
import PlaceFilters from '@/components/filters/PlaceFilters'
import SettingGroup from '@/components/settings/SettingGroup'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import {
  FEED_NAME_MAX_LENGTH,
  FETCH_INTERVALS_MINUTES,
  READ_AFTER_DAYS,
} from '@/constants/feeds'
import { useEditFeed } from '@/hooks/feeds/useEditFeed'
import { useTimeText } from '@/hooks/useTimeText'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { EditFeedFormProps } from '@/types/components'

const EditFeedForm = ({
  feed,
  categories,
  filters,
  returnTo,
  isAdmin,
}: EditFeedFormProps) => {
  const t = useTranslations('feeds')
  const tCommon = useTranslations('common')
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
      spacing={2}
    >
      <input type='hidden' name='id' value={feed.id} />
      <input type='hidden' name='returnTo' value={returnTo} />
      <SettingGroup icon={<RssFeedOutlined />} title={tCommon('general')}>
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
          slotProps={{
            htmlInput: { inputMode: 'url', autoCapitalize: 'none' },
          }}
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
          name='readAfterDays'
          label={t('readAfter')}
          value={values.readAfterDays}
          onChange={handleChange}
          helperText={t('readAfterHelp')}
          slotProps={{
            inputLabel: { shrink: true },
            select: { displayEmpty: true },
          }}
        >
          <MenuItem value=''>{t('readAfterNever')}</MenuItem>
          {READ_AFTER_DAYS.map(days => (
            <MenuItem key={days} value={String(days)}>
              {t('readAfterDays', { days })}
            </MenuItem>
          ))}
        </TextField>
      </SettingGroup>
      <SettingGroup
        icon={<SyncOutlined />}
        title={t('fetching')}
        action={<FetchFeedNow feed={feed} />}
      >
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
                ? getFeedErrorText(
                    tErrors,
                    feed.fullArticles.errorCode,
                    isAdmin
                  )
                : null
            }
            onChange={handleSwitch}
          />
        )}
        <PauseFeed feed={feed} />
      </SettingGroup>
      <PlaceFilters from='feed' id={feed.id} filters={filters} />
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
