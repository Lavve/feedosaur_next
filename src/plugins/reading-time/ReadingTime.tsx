import { useTranslations } from 'next-intl'
import type { PluginComponentProps } from '@/types/plugins'

const ReadingTime = ({ data, settings }: PluginComponentProps) => {
  const t = useTranslations('plugin.reading-time')
  const minutes = Math.ceil(Number(data) / settings.wordsPerMinute)

  return t('minutes', { minutes })
}

export default ReadingTime
