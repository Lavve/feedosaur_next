import { useTranslations } from 'next-intl'
import FactGroup from '@/components/ui/FactGroup'

const FACTS = ['sent', 'cost', 'key', 'own'] as const

const AiFacts = () => {
  const t = useTranslations('ai')

  return (
    <FactGroup
      title={t('goodToKnow')}
      facts={FACTS.map(fact => t(`facts.${fact}`))}
    />
  )
}

export default AiFacts
