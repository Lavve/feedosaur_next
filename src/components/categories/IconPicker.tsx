import { Box, ToggleButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryIcon from '@/components/categories/CategoryIcon'
import { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'
import type { CategoryIconName } from '@/types/categories'
import type { IconPickerProps } from '@/types/components'

const ICONS = [null, ...(Object.keys(CATEGORY_ICONS) as CategoryIconName[])]

const IconPicker = ({ value, color, onChange }: IconPickerProps) => {
  const t = useTranslations('categories')

  return (
    <Box
      role='group'
      aria-label={t('icon')}
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)' }}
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
            sx={{ minWidth: 0, height: 44, p: 0, border: 0 }}
          >
            <CategoryIcon color={color} icon={icon} size={24} />
          </ToggleButton>
        )
      })}
    </Box>
  )
}

export default IconPicker
