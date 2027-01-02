'use client'

import { AutoAwesomeOutlined } from '@mui/icons-material'
import { Button, MenuItem, Stack, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { removeAi } from '@/app/(app)/settings/ai/actions'
import AiFacts from '@/components/ai/AiFacts'
import AiKeyField from '@/components/ai/AiKeyField'
import AiModelField from '@/components/ai/AiModelField'
import SettingGroup from '@/components/settings/SettingGroup'
import ConfirmButton from '@/components/ui/ConfirmButton'
import FormActions from '@/components/ui/FormActions'
import {
  AI_COMPANIES,
  AI_URL_EXAMPLES,
  AI_URL_MAX_LENGTH,
} from '@/constants/ai'
import { useAiForm } from '@/hooks/ai/useAiForm'
import type { AiService } from '@/types/ai'
import type { AiFormProps } from '@/types/components'
import { AI_SERVICES, isOwnService } from '@/utils/aiServices'

const AiForm = ({ saved, savedModels }: AiFormProps) => {
  const t = useTranslations('ai')
  const tCommon = useTranslations('common')
  const {
    service,
    url,
    key,
    model,
    models,
    error,
    hasSavedKey,
    isSaving,
    isFinding,
    isTesting,
    canFind,
    canTest,
    canSave,
    changeService,
    changeUrl,
    changeKey,
    changeModel,
    save,
    find,
    test,
  } = useAiForm(saved, savedModels)

  return (
    <Stack component='form' action={save} spacing={2}>
      <SettingGroup icon={<AutoAwesomeOutlined />} title={t('service')}>
        <TextField
          select
          fullWidth
          label={t('chooseService')}
          value={service ?? ''}
          onChange={({ target }) => changeService(target.value as AiService)}
        >
          {AI_SERVICES.map(item => (
            <MenuItem key={item} value={item}>
              {isOwnService(item)
                ? t(`services.${item}`)
                : AI_COMPANIES[item].name}
            </MenuItem>
          ))}
        </TextField>
        {service && isOwnService(service) && (
          <TextField
            label={t('url')}
            placeholder={AI_URL_EXAMPLES[service]}
            type='url'
            autoComplete='off'
            value={url}
            onChange={({ target }) => changeUrl(target.value)}
            helperText={t(`urlHelp.${service}`)}
            slotProps={{ htmlInput: { maxLength: AI_URL_MAX_LENGTH } }}
          />
        )}
        {service && (
          <>
            <AiKeyField
              service={service}
              value={key}
              hasSavedKey={hasSavedKey}
              onChange={changeKey}
            />
            <AiModelField
              service={service}
              value={model}
              models={models}
              isFinding={isFinding}
              canFind={canFind}
              onChange={changeModel}
              onFind={find}
            />
          </>
        )}
      </SettingGroup>
      <AiFacts />
      <FormActions
        error={error}
        start={
          saved && (
            <ConfirmButton
              label={t('delete')}
              title={t('deleteTitle')}
              text={t('deleteText')}
              action={removeAi}
            />
          )
        }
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
          {tCommon('save')}
        </Button>
      </FormActions>
    </Stack>
  )
}

export default AiForm
