import {
  Box,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingRow from '@/components/settings/SettingRow'
import { PRIMARY_COLORS } from '@/constants/theme'
import type { PrimaryColorSettingProps } from '@/types/components'
import type { PrimaryColor } from '@/types/theme'

const COLORS = Object.keys(PRIMARY_COLORS) as PrimaryColor[]

const PrimaryColorSetting = ({ value, onChange }: PrimaryColorSettingProps) => {
  const t = useTranslations('settings')

  return (
    <Stack sx={{ gap: 1 }}>
      <SettingRow label={t('color')} labelId='primary-color'>
        <Typography color='secondary'>{t(`colors.${value}`)}</Typography>
      </SettingRow>
      <ToggleButtonGroup
        exclusive
        fullWidth
        aria-labelledby='primary-color'
        value={value}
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
              sx={{ px: 1 }}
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
    </Stack>
  )
}

export default PrimaryColorSetting
