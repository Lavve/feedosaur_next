'use client'

import {
  ChatBubbleOutlineOutlined,
  NotificationsOutlined,
  SendOutlined,
} from '@mui/icons-material'
import { Alert, Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageColumns from '@/components/layout/PageColumns'
import CleanupField from '@/components/notifications/CleanupField'
import EventField from '@/components/notifications/EventField'
import FrequencyField from '@/components/notifications/FrequencyField'
import RemoveTemplate from '@/components/notifications/RemoveTemplate'
import SourceFields from '@/components/notifications/SourceFields'
import SummaryFacts from '@/components/notifications/SummaryFacts'
import TemplateField from '@/components/notifications/TemplateField'
import TemplatePreview from '@/components/notifications/TemplatePreview'
import TemplateTargets from '@/components/notifications/TemplateTargets'
import VariableButtons from '@/components/notifications/VariableButtons'
import SettingGroup from '@/components/settings/SettingGroup'
import SwitchSetting from '@/components/settings/SwitchSetting'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import {
  TEMPLATE_BODY_MAX_LENGTH,
  TEMPLATE_NAME_MAX_LENGTH,
  TEMPLATE_TITLE_MAX_LENGTH,
} from '@/constants/notifications'
import { ROUTES } from '@/constants/routes'
import { useTemplateForm } from '@/hooks/notifications/useTemplateForm'
import type { TemplateFormProps } from '@/types/components'
import { usesVariable } from '@/utils/template'

const TemplateForm = (props: TemplateFormProps) => {
  const t = useTranslations('notifications')
  const tCommon = useTranslations('common')
  const {
    isEnabled,
    setIsEnabled,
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
  const isUnused =
    props.id !== null &&
    props.draft.event === 'filter' &&
    values.event === 'filter' &&
    props.filterCount === 0

  return (
    <Stack component='form' action={save} spacing={2}>
      <PageColumns
        left={
          <>
            <SettingGroup
              icon={<NotificationsOutlined />}
              title={tCommon('general')}
            >
              {props.id !== null && (
                <SwitchSetting
                  label={t('useTemplate')}
                  isOn={isEnabled}
                  onChange={setIsEnabled}
                />
              )}
              <EventField
                events={props.events}
                value={values.event}
                onChange={changeEvent}
              />
              {isUnused && (
                <Alert
                  severity='warning'
                  action={
                    <Button
                      href={ROUTES.filters}
                      color='inherit'
                      size='small'
                      sx={{ whiteSpace: 'nowrap' }}
                    >
                      {t('showFilters')}
                    </Button>
                  }
                >
                  {t('problems.noFilter')}
                </Alert>
              )}
              {values.event !== 'filter' && props.filterCount > 0 && (
                <Alert severity='warning'>
                  {t('leavesFilters', { count: props.filterCount })}
                </Alert>
              )}
              {values.event === 'article' && (
                <>
                  <FrequencyField
                    frequency={values.frequency}
                    sendMinute={values.sendMinute}
                    timeZone={props.timeZone}
                    onChange={change}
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
              <LimitedTextField
                label={t('name')}
                autoComplete='off'
                value={values.name}
                maxLength={TEMPLATE_NAME_MAX_LENGTH}
                onChange={({ target }) => change({ name: target.value })}
              />
            </SettingGroup>
            <SettingGroup icon={<SendOutlined />} title={t('targets')}>
              <TemplateTargets
                targets={props.targets}
                targetIds={values.targetIds}
                onChange={targetIds => change({ targetIds })}
              />
            </SettingGroup>
          </>
        }
        right={
          <>
            <SettingGroup
              icon={<ChatBubbleOutlineOutlined />}
              title={t('message')}
              action={
                <Button variant='outlined' onClick={reset} disabled={isDefault}>
                  {t('reset')}
                </Button>
              }
            >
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
            </SettingGroup>
            {values.event === 'article' && usesVariable(values, 'summary') && (
              <SummaryFacts aiState={props.aiState} />
            )}
            <TemplatePreview template={preview} />
          </>
        }
      />
      <FormActions
        error={error}
        start={
          props.id !== null && (
            <RemoveTemplate id={props.id} filterCount={props.filterCount} />
          )
        }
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
    </Stack>
  )
}

export default TemplateForm
