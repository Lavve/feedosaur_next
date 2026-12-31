import { Alert, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import CopyField from '@/components/ui/CopyField'
import DoneButton from '@/components/ui/DoneButton'
import FormActions from '@/components/ui/FormActions'
import { API_ROUTES, ROUTES } from '@/constants/routes'
import type { NewApiKeyProps } from '@/types/components'

const NewApiKey = ({ apiKey }: NewApiKeyProps) => {
  const t = useTranslations('apiKeys')
  const { origin } = window.location

  return (
    <Stack spacing={2}>
      <Alert severity='warning'>{t('created')}</Alert>
      <SettingGroup>
        <CopyField
          label={t('key')}
          value={apiKey}
          copyLabel={t('copyKey')}
          copiedText={t('keyCopied')}
        />
        <CopyField
          label={t('address')}
          value={origin}
          copyLabel={t('copyAddress')}
          copiedText={t('addressCopied')}
        />
        <CopyField
          label={t('example')}
          value={`curl -H "Authorization: Bearer ${apiKey}" ${origin}${API_ROUTES.me}`}
          copyLabel={t('copyExample')}
          copiedText={t('exampleCopied')}
        />
      </SettingGroup>
      <FormActions>
        <DoneButton href={ROUTES.apiKeys}>{t('done')}</DoneButton>
      </FormActions>
    </Stack>
  )
}

export default NewApiKey
