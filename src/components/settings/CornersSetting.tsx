import { Box, Slider, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { CORNERS } from '@/constants/theme'
import type { CornersSettingProps } from '@/types/components'
import type { Corners } from '@/types/theme'
import { getCornerRadius } from '@/utils/getCornerRadius'

const CornersSetting = ({ value, onDrag, onSave }: CornersSettingProps) => {
  const t = useTranslations('settings')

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
          value={value}
          onChange={(_event, corners) => onDrag(corners as Corners)}
          onChangeCommitted={(_event, corners) => onSave(corners as Corners)}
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
    </div>
  )
}

export default CornersSetting
