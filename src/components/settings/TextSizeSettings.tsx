import { Box, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import TextSizeSlider from '@/components/settings/TextSizeSlider'
import { TEXT_SIZE_LIMITS } from '@/constants/textSize'
import { useTextSize } from '@/hooks/settings/useTextSize'
import type { TextSizeSettingsProps } from '@/types/components'

const TextSizeSettings = (props: TextSizeSettingsProps) => {
  const t = useTranslations('settings')
  const { textSize, saveTextSize } = useTextSize(props.textSize)
  return (
    <Stack sx={{ gap: 1 }}>
      <TextSizeSlider
        label={t('appTextSize')}
        limits={TEXT_SIZE_LIMITS.app}
        value={textSize.app}
        onSave={app => saveTextSize({ app })}
      />
      <TextSizeSlider
        label={t('articleTextSize')}
        limits={TEXT_SIZE_LIMITS.article}
        value={textSize.article}
        onSave={article => saveTextSize({ article })}
      />
      <Box
        className='article-text'
        sx={{ p: 2, borderRadius: 1, backgroundColor: 'background.paper' }}
      >
        <p>{t('textSizeExample')}</p>
      </Box>
      <Typography variant='body2' color='secondary'>
        {t('textSizeHelp')}
      </Typography>
    </Stack>
  )
}

export default TextSizeSettings
