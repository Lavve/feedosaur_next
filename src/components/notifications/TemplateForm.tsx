'use client'

import { Alert, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import CleanupField from '@/components/notifications/CleanupField'
import EventField from '@/components/notifications/EventField'
import FrequencyField from '@/components/notifications/FrequencyField'
import SourceFields from '@/components/notifications/SourceFields'
import TemplateField from '@/components/notifications/TemplateField'
import TemplatePreview from '@/components/notifications/TemplatePreview'
import TemplateTargets from '@/components/notifications/TemplateTargets'
import VariableButtons from '@/components/notifications/VariableButtons'
import LimitedTextField from '@/components/ui/LimitedTextField'
import {
  TEMPLATE_BODY_MAX_LENGTH,
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import { useTemplateForm } from '@/hooks/notifications/useTemplateForm'
import type { TemplateFormProps } from '@/types/components'

const TemplateForm = (props: TemplateFormProps) => {
  const t = useTranslations('notifications')
  const {
    values,
    unknown,
    preview,
    error,
    isPending,
    isDefault,
    canSave,
    titleRef,
    bodyRef,
    change,
    changeEvent,
    choose,
    insert,
    reset,
    save,
  } = useTemplateForm(props)

  return (
    <Stack component='form' action={save} spacing={2.5}>
      {error && <Alert severity='error'>{error}</Alert>}
      <LimitedTextField
        label={t('name')}
        autoComplete='off'
        value={values.name}
        maxLength={TEMPLATE_NAME_MAX_LENGTH}
        onChange={({ target }) => change({ name: target.value })}
      />
      <EventField
        events={props.events}
        value={values.event}
        onChange={changeEvent}
      />
      {values.event !== 'filter' && props.filterCount > 0 && (
        <Alert severity='warning'>
          {t('leavesFilters', { count: props.filterCount })}
        </Alert>
      )}
      {values.event === 'article' && (
        <>
          <FrequencyField
            value={values.frequency}
            onChange={frequency => change({ frequency })}
          />
          <SourceFields
            feeds={props.feeds}
            categories={props.categories}
            source={values.source}
            subscriptionIds={values.subscriptionIds}
            categoryIds={values.categoryIds}
            onChange={change}
          />
        </>
      )}
      {values.event === 'cleanup' && (
        <CleanupField
          skipsEmpty={values.skipsEmpty}
          onChange={skipsEmpty => change({ skipsEmpty })}
        />
      )}
      <TemplateTargets
        targets={props.targets}
        targetIds={values.targetIds}
        onChange={targetIds => change({ targetIds })}
      />
      <TemplateField
        label={t('templateTitle')}
        value={values.title}
        maxLength={TEMPLATE_TITLE_MAX_LENGTH}
        unknownVariable={unknown.title}
        inputRef={titleRef}
        onChange={title => change({ title })}
        onFocus={() => choose('title')}
      />
      <TemplateField
        isMultiline
        label={t('templateBody')}
        value={values.body}
        maxLength={TEMPLATE_BODY_MAX_LENGTH}
        unknownVariable={unknown.body}
        inputRef={bodyRef}
        onChange={body => change({ body })}
        onFocus={() => choose('body')}
      />
      <VariableButtons event={values.event} onInsert={insert} />
      <TemplatePreview template={preview} />
      <Stack direction='row' sx={{ gap: 1 }}>
        <Button
          type='submit'
          variant='contained'
          loading={isPending}
          disabled={!canSave}
        >
          {t('save')}
        </Button>
        <Button onClick={reset} disabled={isDefault}>
          {t('reset')}
        </Button>
      </Stack>
    </Stack>
  )
}

export default TemplateForm
