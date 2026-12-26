'use client'

import { Box, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CleanupSelect from '@/components/settings/CleanupSelect'
import { CLEANUP_CHOICES } from '@/constants/cleanup'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendCleanupSettings } from '@/lib/api/client'
import type { CleanupSettingsProps } from '@/types/components'

/** For administrators, since it applies to everyone on the server. */
const CleanupSettings = (props: CleanupSettingsProps) => {
  const t = useTranslations('settings')
  const { settings, changeSettings } = useSettings(
    props.settings,
    sendCleanupSettings
  )
  return (
    <Box component='section'>
      <Typography component='h2' variant='h6'>
        {t('cleanup')}
      </Typography>
      <Typography variant='body2' color='secondary' sx={{ mt: 0.5, mb: 2 }}>
        {t('cleanupHelp')}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
        <CleanupSelect
          label={t('removeRead')}
          choices={CLEANUP_CHOICES.readDays}
          value={settings.readDays}
          onChange={readDays => changeSettings({ readDays })}
        />
        <CleanupSelect
          label={t('removeUnread')}
          choices={CLEANUP_CHOICES.unreadDays}
          value={settings.unreadDays}
          onChange={unreadDays => changeSettings({ unreadDays })}
        />
      </Stack>
    </Box>
  )
}

export default CleanupSettings
