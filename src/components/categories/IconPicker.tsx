import { Box, ToggleButton, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'
import type { CategoryIconName } from '@/types/categories'
import type { IconPickerProps } from '@/types/components'

const ICONS = [null, ...(Object.keys(CATEGORY_ICONS) as CategoryIconName[])]

const IconPicker = ({ value, color, onChange }: IconPickerProps) => {
  const t = useTranslations('categories')

  return (
    <div>
      <Typography id='category-icon' sx={{ mb: 1 }}>
        {t('icon')}
      </Typography>
      <Box
        role='group'
        aria-labelledby='category-icon'
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(44px, 1fr))',
          gap: 0.5,
        }}
      >
        {ICONS.map(icon => {
          const label = icon ? t(`icons.${icon}`) : t('noIcon')
          return (
            <ToggleButton
              key={icon}
              value={icon ?? ''}
              selected={icon === value}
              onChange={() => onChange(icon)}
              aria-label={label}
              title={label}
              sx={{ height: 44, p: 0 }}
            >
              <CategoryIcon color={color} icon={icon} />
            </ToggleButton>
          )
        })}
      </Box>
    </div>
  )
}

export default IconPicker
