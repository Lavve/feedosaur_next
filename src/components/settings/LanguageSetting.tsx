import { MenuItem, TextField } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { LOCALES, type Locale } from '@/i18n/locales'
import type { LanguageSettingProps } from '@/types/components'

const HAS_CHOICE = LOCALES.length > 1

const getLanguageName = (locale: string) => {
  const name =
    new Intl.DisplayNames(locale, { type: 'language' }).of(locale) ?? locale
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
}

const LANGUAGES = LOCALES.map(locale => ({
  locale,
  name: getLanguageName(locale),
})).sort((a, b) => a.name.localeCompare(b.name, 'en'))

const LanguageSetting = ({ value, onChange }: LanguageSettingProps) => {
  const t = useTranslations('settings')
  const locale = useLocale()

  return (
    <TextField
      select
      fullWidth
      disabled={!HAS_CHOICE}
      label={t('language')}
      value={value ?? locale}
      onChange={({ target }) => onChange(target.value as Locale)}
    >
      {LANGUAGES.map(language => (
        <MenuItem
          key={language.locale}
          value={language.locale}
          lang={language.locale}
        >
          {language.name}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default LanguageSetting
