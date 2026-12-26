import { ToggleButton, ToggleButtonGroup } from '@mui/material'
import { useColorScheme } from '@mui/material/styles'
import { useTranslations } from 'next-intl'
import SettingRow from '@/components/settings/SettingRow'
import { THEME_MODES } from '@/constants/theme'
import type { ThemeModeSettingProps } from '@/types/components'
import type { ThemeMode } from '@/types/theme'

const ThemeModeSetting = ({ value, onChange }: ThemeModeSettingProps) => {
  const t = useTranslations('settings')
  // Not known on the server
  const { systemMode = null } = useColorScheme()
  const shown = value === 'system' ? systemMode : value

  /** Null when the chosen one is clicked again, which keeps what is shown. */
  const choose = (mode: ThemeMode | null) => {
    const chosen = mode ?? shown
    if (chosen && chosen !== value) {
      onChange(chosen)
    }
  }

  return (
    <SettingRow label={t('theme')} labelId='theme-mode'>
      <ToggleButtonGroup
        exclusive
        color='primary'
        aria-labelledby='theme-mode'
        value={shown}
        onChange={(_event, mode) => choose(mode)}
      >
        {THEME_MODES.map(mode => (
          <ToggleButton key={mode} value={mode}>
            {t(`themeModes.${mode}`)}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </SettingRow>
  )
}

export default ThemeModeSetting
