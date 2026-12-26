import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { FONTS } from '@/constants/theme'
import type { FontSettingProps } from '@/types/components'
import type { Font } from '@/types/theme'

const FONT_KEYS = Object.keys(FONTS) as Font[]

const FontSetting = ({ value, onChange }: FontSettingProps) => {
  const t = useTranslations('settings')
  return (
    <TextField
      select
      fullWidth
      label={t('font')}
      value={value}
      onChange={({ target }) => onChange(target.value as Font)}
    >
      {FONT_KEYS.map(font => (
        // Each name in its own font, which is not downloaded until the menu opens
        <MenuItem
          key={font}
          value={font}
          sx={{ fontFamily: FONTS[font].family }}
        >
          {FONTS[font].name}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default FontSetting
