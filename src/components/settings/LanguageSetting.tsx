import { MenuItem, TextField } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { LOCALES, type Locale } from '@/i18n/locales'
import type { LanguageSettingProps } from '@/types/components'

const HAS_CHOICE = LOCALES.length > 1

/** Languages are written in their own language, so that anyone finds theirs. */
const getLanguageName = (locale: string) =>
  new Intl.DisplayNames(locale, { type: 'language' }).of(locale)

/** Shows the language of the browser until the user has chosen one. */
const LanguageSetting = ({ value, onChange }: LanguageSettingProps) => {
  const t = useTranslations('settings')
  const locale = useLocale()
  return (
    <TextField
      select
      fullWidth
      disabled={!HAS_CHOICE}
      label={t('language')}
      helperText={HAS_CHOICE ? undefined : t('onlyLanguage')}
      value={value ?? locale}
      onChange={({ target }) => onChange(target.value as Locale)}
    >
      {LOCALES.map(option => (
        <MenuItem key={option} value={option} lang={option}>
          {getLanguageName(option)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default LanguageSetting
