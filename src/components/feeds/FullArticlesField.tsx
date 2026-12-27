import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { FullArticlesFieldProps } from '@/types/components'

const FullArticlesField = ({
  isOn,
  errorCode,
  onChange,
}: FullArticlesFieldProps) => {
  const t = useTranslations('feeds')
  const tErrors = useTranslations('feedErrors')
  const helpId = useId()

  return (
    <FormControl error={errorCode !== null}>
      <FormControlLabel
        control={
          <Switch
            name='fullArticles'
            checked={isOn}
            onChange={onChange}
            slotProps={{ input: { 'aria-describedby': helpId } }}
          />
        }
        label={t('fullArticles')}
        labelPlacement='start'
        sx={{ justifyContent: 'space-between', ml: 0 }}
      />
      <FormHelperText id={helpId} sx={{ mt: 0, mx: 0 }}>
        {errorCode === null
          ? t('fullArticlesHelp')
          : t('fullArticlesFailed', {
              reason: getFeedErrorText(tErrors, errorCode),
            })}
      </FormHelperText>
    </FormControl>
  )
}

export default FullArticlesField
