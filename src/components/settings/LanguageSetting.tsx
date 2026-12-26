import { MenuItem, TextField } from '@mui/material'
import { useTranslations } from 'next-intl'
import { isLocale, LOCALES } from '@/i18n/locales'
import type { LanguageSettingProps } from '@/types/components'

const BROWSER = 'browser'

/** Languages are written in their own language, so that anyone finds theirs. */
const getLanguageName = (locale: string) =>
  new Intl.DisplayNames(locale, { type: 'language' }).of(locale)

const LanguageSetting = ({ value, onChange }: LanguageSettingProps) => {
  const t = useTranslations('settings')
  return (
    <TextField
      select
      fullWidth
      label={t('language')}
      value={value ?? BROWSER}
      onChange={({ target }) =>
        onChange(isLocale(target.value) ? target.value : null)
      }
      sx={{ mt: 2 }}
    >
      <MenuItem value={BROWSER}>{t('browserLanguage')}</MenuItem>
      {LOCALES.map(locale => (
        <MenuItem key={locale} value={locale} lang={locale}>
          {getLanguageName(locale)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default LanguageSetting
