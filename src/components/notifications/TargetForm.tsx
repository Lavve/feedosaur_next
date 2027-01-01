'use client'

import { SendOutlined, TuneOutlined } from '@mui/icons-material'
import { Button, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import AddressField from '@/components/notifications/AddressField'
import KindPicker from '@/components/notifications/KindPicker'
import NtfyFields from '@/components/notifications/NtfyFields'
import RemoveTarget from '@/components/notifications/RemoveTarget'
import TargetSteps from '@/components/notifications/TargetSteps'
import TelegramFields from '@/components/notifications/TelegramFields'
import WebhookFields from '@/components/notifications/WebhookFields'
import SettingGroup from '@/components/settings/SettingGroup'
import SwitchSetting from '@/components/settings/SwitchSetting'
import FormActions from '@/components/ui/FormActions'
import LimitedTextField from '@/components/ui/LimitedTextField'
import { TARGET_NAME_MAX_LENGTH } from '@/constants/notifications'
import { useTargetForm } from '@/hooks/notifications/useTargetForm'
import type { TargetFormProps } from '@/types/components'

const FIELDS = {
  device: null,
  ntfy: NtfyFields,
  telegram: TelegramFields,
  discord: AddressField,
  slack: AddressField,
  webhook: WebhookFields,
}

const TargetForm = (props: TargetFormProps) => {
  const t = useTranslations('notifications')
  const {
    isEnabled,
    setIsEnabled,
    kind,
    name,
    fields,
    error,
    isSaving,
    isTesting,
    canSave,
    canTest,
    isSaved,
    pushSupport,
    changeKind,
    changeName,
    changeFields,
    save,
    test,
  } = useTargetForm(props)
  const Fields = kind && FIELDS[kind]
  // A browser can only be added from itself
  const hasSteps = !props.isWorking && (props.id === null || kind !== 'device')
  const isAlone = props.id !== null && !hasSteps

  return (
    <Stack component='form' action={save} spacing={2}>
      {props.id === null && (
        <SettingGroup icon={<SendOutlined />} title={t('kind')}>
          <KindPicker
            value={kind}
            pushSupport={pushSupport}
            onChange={changeKind}
          />
        </SettingGroup>
      )}
      {kind && hasSteps && <TargetSteps kind={kind} />}
      {kind && (
        <SettingGroup
          icon={<TuneOutlined />}
          title={
            isAlone
              ? undefined
              : t(kind === 'device' ? 'deviceName' : 'details')
          }
        >
          {props.id !== null && (
            <SwitchSetting
              label={t('useTarget')}
              help={t('useTargetHelp')}
              isOn={isEnabled}
              onChange={setIsEnabled}
            />
          )}
          {Fields && (
            <Fields fields={fields} isSaved={isSaved} onChange={changeFields} />
          )}
          <LimitedTextField
            label={t('name')}
            helperText={t('nameHelp')}
            autoComplete='off'
            value={name}
            maxLength={TARGET_NAME_MAX_LENGTH}
            onChange={({ target }) => changeName(target.value)}
          />
        </SettingGroup>
      )}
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
