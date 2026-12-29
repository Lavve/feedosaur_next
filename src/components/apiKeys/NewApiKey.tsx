import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import BackLink from '@/components/ui/BackLink'
import CopyField from '@/components/ui/CopyField'
import { API_ROUTES, ROUTES } from '@/constants/routes'
import type { NewApiKeyProps } from '@/types/components'

const NewApiKey = ({ apiKey }: NewApiKeyProps) => {
  const t = useTranslations('apiKeys')
  const address = window.location.origin + API_ROUTES.me

  return (
    <Stack spacing={2.5}>
      <Typography>{t('created')}</Typography>
      <CopyField
        label={t('key')}
        value={apiKey}
        copyLabel={t('copyKey')}
        copiedText={t('keyCopied')}
      />
      <CopyField
        label={t('example')}
        value={`curl -H "Authorization: Bearer ${apiKey}" ${address}`}
        copyLabel={t('copyExample')}
        copiedText={t('exampleCopied')}
      />
      <Button
        component={BackLink}
        href={ROUTES.apiKeys}
        variant='contained'
        sx={{ alignSelf: { sm: 'flex-start' } }}
      >
        {t('done')}
      </Button>
    </Stack>
  )
}

export default NewApiKey
