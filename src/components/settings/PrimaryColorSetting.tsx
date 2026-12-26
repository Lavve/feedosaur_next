import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingRow from '@/components/settings/SettingRow'
import { PRIMARY_COLORS } from '@/constants/theme'
import type { PrimaryColorSettingProps } from '@/types/components'
import type { PrimaryColor } from '@/types/theme'

const COLORS = Object.keys(PRIMARY_COLORS) as PrimaryColor[]

const PrimaryColorSetting = ({ value, onChange }: PrimaryColorSettingProps) => {
  const t = useTranslations('settings')
  return (
    <SettingRow label={t('color')} labelId='primary-color'>
      <ToggleButtonGroup
        exclusive
        aria-labelledby='primary-color'
        value={value}
        // Null when the chosen one is clicked again
        onChange={(_event, color) => color && onChange(color)}
      >
        {COLORS.map(color => {
          const { light, dark } = PRIMARY_COLORS[color]
          return (
            <ToggleButton
              key={color}
              value={color}
              aria-label={t(`colors.${color}`)}
              title={t(`colors.${color}`)}
              sx={{ px: 1.25 }}
            >
              <Box
                component='span'
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  backgroundColor: `light-dark(${light.main}, ${dark.main})`,
                }}
              />
            </ToggleButton>
          )
        })}
      </ToggleButtonGroup>
    </SettingRow>
  )
}

export default PrimaryColorSetting
