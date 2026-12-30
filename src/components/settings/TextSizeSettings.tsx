import { Box, Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import TextSizeSlider from '@/components/settings/TextSizeSlider'
import { TEXT_SIZE_LIMITS } from '@/constants/textSize'
import { TEXT_SIZE_VARIABLE } from '@/constants/theme'
import { useTextSize } from '@/hooks/settings/useTextSize'
import type { TextSizeSettingsProps } from '@/types/components'
import { getTextSizeStyle } from '@/utils/textSize'

const TextSizeSettings = (props: TextSizeSettingsProps) => {
  const t = useTranslations('settings')
  const { textSize, saveTextSize } = useTextSize(props.textSize)
  const [exampleSize, setExampleSize] = useState(textSize.article)
  const example = getTextSizeStyle({ ...textSize, article: exampleSize })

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
        onDrag={setExampleSize}
        onSave={article => saveTextSize({ article })}
      />
      <Stack
        spacing={1.5}
        sx={{ p: 2, borderRadius: 1, backgroundColor: 'background.paper' }}
      >
        <Typography variant='caption' color='secondary'>
          {t('preview')}
        </Typography>
        <Box
          className='article-text'
          style={{ fontSize: example[TEXT_SIZE_VARIABLE] }}
          sx={{ textWrap: 'pretty' }}
        >
          {t('textSizeExample')
            .split('\n')
            .map(paragraph => (
              <p key={paragraph}>{paragraph}</p>
            ))}
        </Box>
        <Box inert sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant='contained'>{t('previewButton')}</Button>
        </Box>
      </Stack>
      <Typography variant='body2' color='secondary'>
        {t('textSizeHelp')}
      </Typography>
    </Stack>
  )
}

export default TextSizeSettings
