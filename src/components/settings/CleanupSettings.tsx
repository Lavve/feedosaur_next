'use client'

import { Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CleanupSelect from '@/components/settings/CleanupSelect'
import { CLEANUP_CHOICES } from '@/constants/cleanup'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendCleanupSettings } from '@/lib/api/client'
import type { CleanupSettingsProps } from '@/types/components'

const CleanupSettings = (props: CleanupSettingsProps) => {
  const t = useTranslations('settings')
  const { settings, changeSettings } = useSettings(
    props.settings,
    sendCleanupSettings
  )
  const getDaysText = (days: number | null) =>
    days === null ? t('never') : t('days', { count: days })

  return (
    <Stack sx={{ gap: 2 }}>
      <Typography variant='body2' color='secondary'>
        {t('cleanupHelp')}
      </Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 2 }}>
        <CleanupSelect
          label={t('removeRead')}
          choices={CLEANUP_CHOICES.readDays}
          value={settings.readDays}
          getText={getDaysText}
          onChange={readDays => changeSettings({ readDays })}
        />
        <CleanupSelect
          label={t('removeUnread')}
          choices={CLEANUP_CHOICES.unreadDays}
          value={settings.unreadDays}
          getText={getDaysText}
          onChange={unreadDays => changeSettings({ unreadDays })}
        />
      </Stack>
      <Typography variant='body2' color='secondary' sx={{ mt: 2 }}>
        {t('keptBackupsHelp')}
      </Typography>
      <CleanupSelect
        label={t('keptBackups')}
        choices={CLEANUP_CHOICES.keptBackups}
        value={settings.keptBackups}
        getText={count =>
          count === null ? t('allBackups') : t('newestBackups', { count })
        }
        onChange={keptBackups => changeSettings({ keptBackups })}
      />
    </Stack>
  )
}

export default CleanupSettings
