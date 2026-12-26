import { ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import { CATEGORY_COLORS } from '@/constants/categories'
import type { CategoryColor } from '@/types/categories'
import type { ColorPickerProps } from '@/types/components'

const NONE = 'none'
const COLORS = Object.keys(CATEGORY_COLORS) as CategoryColor[]

const ColorPicker = ({ value, onChange }: ColorPickerProps) => {
  const t = useTranslations('categories')
  return (
    <div>
      <Typography id='category-color' sx={{ mb: 1 }}>
        {t('color')}
      </Typography>
      <ToggleButtonGroup
        exclusive
        aria-labelledby='category-color'
        value={value ?? NONE}
        onChange={(_event, color) =>
          // Null when the chosen one is clicked again
          color && onChange(color === NONE ? null : color)
        }
      >
        <ToggleButton value={NONE} aria-label={t('noColor')} sx={{ px: 1.25 }}>
          <CategoryIcon color={null} icon={null} />
        </ToggleButton>
        {COLORS.map(color => (
          <ToggleButton
            key={color}
            value={color}
            aria-label={t(`colors.${color}`)}
            title={t(`colors.${color}`)}
            sx={{ px: 1.25 }}
          >
            <CategoryIcon color={color} icon={null} />
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  )
}

export default ColorPicker
