import { Alert, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CopyField from '@/components/ui/CopyField'
import { UPDATE_LOG_COMMANDS } from '@/constants/updates'
import { APP_VERSION } from '@/constants/version'
import type { UpdateFailureProps } from '@/types/components'

const UpdateFailure = ({ failure }: UpdateFailureProps) => {
  const t = useTranslations('updates')

  return (
    <Alert
      severity='error'
      variant='outlined'
      sx={{ width: 1, '& .MuiAlert-message': { flexGrow: 1, minWidth: 0 } }}
    >
      <Typography variant='body2' sx={{ fontWeight: 600 }}>
        {t(`failure.${failure}`, { version: APP_VERSION })}
      </Typography>
      <Stack spacing={2} sx={{ mt: 0.5 }}>
        <Typography variant='body2'>{t('seeLog')}</Typography>
        <CopyField
          label={t('command')}
          value={UPDATE_LOG_COMMANDS[failure]}
          copyLabel={t('copyCommand')}
          copiedText={t('commandCopied')}
          isCode
        />
      </Stack>
    </Alert>
  )
}

export default UpdateFailure
