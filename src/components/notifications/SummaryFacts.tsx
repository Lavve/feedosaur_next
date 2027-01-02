import { Alert, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import FactGroup from '@/components/ui/FactGroup'
import { ROUTES } from '@/constants/routes'
import type { SummaryFactsProps } from '@/types/components'

const FACTS = ['how', 'fallback', 'limits', 'cost', 'private'] as const

const SummaryFacts = ({ aiState }: SummaryFactsProps) => {
  const t = useTranslations('notifications.summaryHelp')

  return (
    <FactGroup
      title={t('title')}
      facts={FACTS.map(fact => t(`facts.${fact}`))}
      action={
        aiState === 'on' && (
          <Button variant='outlined' href={ROUTES.ai}>
            {t('settings')}
          </Button>
        )
      }
    >
      {aiState !== 'on' && (
        <Alert
          severity='warning'
          action={
            aiState === 'missing' && (
              <Button href={ROUTES.ai} color='inherit' size='small'>
                {t('connect')}
              </Button>
            )
          }
        >
          {t(aiState)}
        </Alert>
      )}
    </FactGroup>
  )
}

export default SummaryFacts
