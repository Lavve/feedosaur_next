'use client'

import {
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import LanguageSetting from '@/components/settings/LanguageSetting'
import SettingRow from '@/components/settings/SettingRow'
import UnreadDaysSetting from '@/components/settings/UnreadDaysSetting'
import { useSettings } from '@/hooks/settings/useSettings'
import { LOCALES } from '@/i18n/locales'
import { sendSettings } from '@/lib/api/client'
import type { ReadingSettingsProps } from '@/types/components'

const ReadingSettings = (props: ReadingSettingsProps) => {
  const t = useTranslations('settings')
  const router = useRouter()
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)
  return (
    <Stack component='section' sx={{ gap: 2 }}>
      <Typography component='h2' variant='h6'>
        {t('reading')}
      </Typography>
      <SettingRow label={t('articleOrder')} labelId='article-order'>
        <ToggleButtonGroup
          exclusive
          color='primary'
          aria-labelledby='article-order'
          value={settings.articleOrder}
          onChange={(_event, articleOrder) =>
            // Null when the chosen one is clicked again
            articleOrder && changeSettings({ articleOrder })
          }
        >
          <ToggleButton value='newest'>{t('newestFirst')}</ToggleButton>
          <ToggleButton value='oldest'>{t('oldestFirst')}</ToggleButton>
        </ToggleButtonGroup>
      </SettingRow>
      <UnreadDaysSetting
        value={settings.newFeedUnreadDays}
        onChange={newFeedUnreadDays => changeSettings({ newFeedUnreadDays })}
      />
      {LOCALES.length > 1 && (
        <LanguageSetting
          value={settings.language}
          onChange={async language => {
            await changeSettings({ language })
            // The texts come from the server
            router.refresh()
          }}
        />
      )}
    </Stack>
  )
}

export default ReadingSettings
