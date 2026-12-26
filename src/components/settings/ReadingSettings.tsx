'use client'

import { Box, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import LanguageSetting from '@/components/settings/LanguageSetting'
import { useSettings } from '@/hooks/settings/useSettings'
import { LOCALES } from '@/i18n/locales'
import { sendSettings } from '@/lib/api/client'
import type { ReadingSettingsProps } from '@/types/components'

const ReadingSettings = (props: ReadingSettingsProps) => {
  const t = useTranslations('settings')
  const router = useRouter()
  const { settings, changeSettings } = useSettings(props.settings, sendSettings)
  return (
    <Box component='section'>
      <Typography component='h2' variant='h6' sx={{ mb: 1 }}>
        {t('reading')}
      </Typography>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Typography id='article-order'>{t('articleOrder')}</Typography>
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
      </Box>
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
    </Box>
  )
}

export default ReadingSettings
