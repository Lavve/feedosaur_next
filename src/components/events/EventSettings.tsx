'use client'

import { Link, MenuItem, TextField, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import { EVENT_DAYS } from '@/constants/events'
import { ROUTES } from '@/constants/routes'
import { useSettings } from '@/hooks/settings/useSettings'
import { sendSettings } from '@/lib/api/client'
import type { EventSettingsProps } from '@/types/components'
import type { UserSettings } from '@/types/userSettings'

const EventSettings = ({ eventDays, canAddTarget }: EventSettingsProps) => {
  const t = useTranslations('events')
  const tSettings = useTranslations('settings')
  const { settings, changeSettings } = useSettings<
    Pick<UserSettings, 'eventDays'>
  >({ eventDays }, sendSettings)

  return (
    <SettingGroup>
      <TextField
        select
        fullWidth
        label={t('removeAfter')}
        helperText={t('removeAfterHelp')}
        value={settings.eventDays}
        onChange={({ target }) =>
          changeSettings({ eventDays: Number(target.value) })
        }
      >
        {EVENT_DAYS.map(days => (
          <MenuItem key={days} value={days}>
            {days === 0
              ? tSettings('never')
              : tSettings('days', { count: days })}
          </MenuItem>
        ))}
      </TextField>
      {canAddTarget && (
        <Typography variant='body2' color='secondary'>
          {t.rich('addTarget', {
            link: text => <Link href={ROUTES.newTarget}>{text}</Link>,
          })}
        </Typography>
      )}
    </SettingGroup>
  )
}

export default EventSettings
