import { MenuItem, TextField } from '@mui/material'
import { useLocale, useTranslations } from 'next-intl'
import { LOCALES, type Locale } from '@/i18n/locales'
import type { LanguageSettingProps } from '@/types/components'

const HAS_CHOICE = LOCALES.length > 1

const getLanguageName = (locale: string) =>
  new Intl.DisplayNames(locale, { type: 'language' }).of(locale)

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
      {LOCALES.map(option => (
        <MenuItem key={option} value={option} lang={option}>
          {getLanguageName(option)}
        </MenuItem>
      ))}
    </TextField>
  )
}

export default LanguageSetting
