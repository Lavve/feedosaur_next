import { Box, ToggleButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import { CATEGORY_COLORS } from '@/constants/categories'
import type { CategoryColor } from '@/types/categories'
import type { ColorPickerProps } from '@/types/components'

const COLORS = [null, ...(Object.keys(CATEGORY_COLORS) as CategoryColor[])]

const ColorPicker = ({ value, onChange }: ColorPickerProps) => {
  const t = useTranslations('categories')

  return (
    <Box
      role='group'
      aria-label={t('color')}
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)' }}
    >
      {COLORS.map(color => {
        const label = color ? t(`colors.${color}`) : t('noColor')
        const tones = color && CATEGORY_COLORS[color]
        const isSelected = color === value
        return (
          <ToggleButton
            key={color}
            value={color ?? ''}
            selected={isSelected}
            onChange={() => onChange(color)}
            aria-label={label}
            title={label}
            sx={{
              minWidth: 0,
              height: 44,
              p: 0,
              border: 0,
              '&.Mui-selected, &.Mui-selected:hover': {
                backgroundColor: 'transparent',
              },
            }}
          >
            <Box
              component='span'
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                border: tones ? 0 : 2,
                borderColor: 'text.secondary',
                backgroundColor: tones
                  ? `light-dark(${tones.light}, ${tones.dark})`
                  : undefined,
                outline: isSelected ? '2px solid' : undefined,
                outlineColor: 'text.primary',
                outlineOffset: 3,
              }}
            />
          </ToggleButton>
        )
      })}
    </Box>
  )
}

export default ColorPicker
