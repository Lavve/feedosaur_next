'use client'

import { Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import AddressField from '@/components/notifications/AddressField'
import KindPicker from '@/components/notifications/KindPicker'
import NtfyFields from '@/components/notifications/NtfyFields'
import RemoveTarget from '@/components/notifications/RemoveTarget'
import TargetSteps from '@/components/notifications/TargetSteps'
import TelegramFields from '@/components/notifications/TelegramFields'
import WebhookFields from '@/components/notifications/WebhookFields'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { TARGET_NAME_MAX_LENGTH } from '@/constants/notifications'
import { useTargetForm } from '@/hooks/notifications/useTargetForm'
import type { TargetFormProps } from '@/types/components'

const FIELDS = {
  ntfy: NtfyFields,
  telegram: TelegramFields,
  discord: AddressField,
  slack: AddressField,
  webhook: WebhookFields,
}

const TargetForm = (props: TargetFormProps) => {
  const t = useTranslations('notifications')
  const {
    kind,
    name,
    fields,
    error,
    isSaving,
    isTesting,
    canSave,
    canTest,
    isSaved,
    changeKind,
    changeName,
    changeFields,
    save,
    test,
  } = useTargetForm(props)
  const Fields = FIELDS[kind]

  return (
    <Stack component='form' action={save} spacing={2.5}>
      {props.id === null && <KindPicker value={kind} onChange={changeKind} />}
      {!props.isWorking && <TargetSteps kind={kind} />}
      <Fields fields={fields} isSaved={isSaved} onChange={changeFields} />
      <LimitedTextField
        label={t('name')}
        autoComplete='off'
        value={name}
        maxLength={TARGET_NAME_MAX_LENGTH}
        onChange={({ target }) => changeName(target.value)}
      />
      <FormActions
        error={error}
        start={props.id !== null && <RemoveTarget id={props.id} />}
      >
        <Button onClick={test} loading={isTesting} disabled={!canTest}>
          {t('test')}
        </Button>
        <Button
          type='submit'
          variant='contained'
          loading={isSaving}
          disabled={!canSave}
        >
          {t('save')}
        </Button>
      </FormActions>
    </Stack>
  )
}

export default TargetForm
