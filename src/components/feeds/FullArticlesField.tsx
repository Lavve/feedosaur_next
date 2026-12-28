import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import type { FullArticlesFieldProps } from '@/types/components'

const FullArticlesField = ({
  isOn,
  reason,
  onChange,
}: FullArticlesFieldProps) => {
  const t = useTranslations('feeds')
  const helpId = useId()

  return (
    <FormControl error={reason !== null}>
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
        {reason === null
          ? t('fullArticlesHelp')
          : t('fullArticlesFailed', { reason })}
      </FormHelperText>
    </FormControl>
  )
}

export default FullArticlesField
