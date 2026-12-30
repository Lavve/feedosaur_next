import { Box, Button, Paper, Slider, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { CORNERS } from '@/constants/theme'
import type { CornersSettingProps } from '@/types/components'
import type { Corners } from '@/types/theme'
import { getCornerRadius } from '@/utils/getCornerRadius'

const CornersSetting = ({ value, onSave }: CornersSettingProps) => {
  const t = useTranslations('settings')
  const [dragged, setDragged] = useState<Corners | null>(null)
  const shown = dragged ?? value
  const radius = getCornerRadius(shown)

  return (
    <div>
      <Typography>{t('corners')}</Typography>
      <Box sx={{ px: 1.25 }}>
        <Slider
          aria-label={t('corners')}
          getAriaValueText={corners =>
            t('cornersValue', getCornerRadius(corners as Corners))
          }
          marks
          step={1}
          min={Math.min(...CORNERS)}
          max={Math.max(...CORNERS)}
          value={shown}
          onChange={(_event, corners) => setDragged(corners as Corners)}
          onChangeCommitted={(_event, corners) => {
            setDragged(null)
            onSave(corners as Corners)
          }}
        />
      </Box>
      <Box
        aria-hidden
        sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
      >
        <Typography variant='body2' color='secondary'>
          {t('cornersStraight')}
        </Typography>
        <Typography variant='body2' color='secondary'>
          {t('cornersRounded')}
        </Typography>
      </Box>
      <Box inert sx={{ display: 'flex', gap: 2, mt: 1.5 }}>
        <Paper
          variant='outlined'
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            px: 2,
            borderRadius: `${radius.box}px`,
          }}
        >
          {t('previewBox')}
        </Paper>
        <Button variant='contained' sx={{ borderRadius: `${radius.button}px` }}>
          {t('previewButton')}
        </Button>
      </Box>
    </div>
  )
}

export default CornersSetting
