import { LightbulbOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageSection from '@/components/ui/PageSection'
import { ROUTES } from '@/constants/routes'
import type { SuggestionsBoxProps } from '@/types/components'

const SuggestionsBox = ({ title, text, origin }: SuggestionsBoxProps) => {
  const t = useTranslations('feeds.suggestions')

  return (
    <PageSection
      icon={<LightbulbOutlined />}
      title={title}
      text={text}
      action={
        <Button
          variant='outlined'
          href={ROUTES.suggestionsFrom(origin)}
          sx={{ flexShrink: 0 }}
        >
          {t('open')}
        </Button>
      }
    />
  )
}

export default SuggestionsBox
