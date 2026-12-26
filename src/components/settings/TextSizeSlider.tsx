import { Box, Slider, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import type { TextSizeSliderProps } from '@/types/components'

const TextSizeSlider = ({
  label,
  limits,
  value,
  onDrag,
  onSave,
}: TextSizeSliderProps) => {
  const t = useTranslations('settings')
  const [shown, setShown] = useState(value)
  return (
    <div>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
        <Typography>{label}</Typography>
        <Typography color='secondary'>
          {t('textSizeValue', { size: shown })}
        </Typography>
      </Box>
      {/* Room for the handle, which is wider than the ends of the line */}
      <Box sx={{ px: 1.25 }}>
        <Slider
          aria-label={label}
          getAriaValueText={size => t('textSizeValue', { size })}
          marks
          step={1}
          min={limits.min}
          max={limits.max}
          value={shown}
          onChange={(_event, size) => {
            setShown(Number(size))
            onDrag?.(Number(size))
          }}
          onChangeCommitted={(_event, size) => onSave(Number(size))}
        />
      </Box>
    </div>
  )
}

export default TextSizeSlider
