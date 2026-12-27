'use client'

import { useTranslations } from 'next-intl'
import { removeFeed } from '@/app/(app)/(feeds)/feeds/actions'
import ConfirmButton from '@/components/ui/ConfirmButton'
import type { RemoveFeedProps } from '@/types/components'

const RemoveFeed = ({ feed }: RemoveFeedProps) => {
  const t = useTranslations('feeds')

  return (
    <ConfirmButton
      label={t('unsubscribe')}
      title={t('unsubscribeTitle', {
        title: feed.customTitle ?? feed.feedTitle,
      })}
      text={t('unsubscribeText')}
      action={() => removeFeed(feed.id)}
    />
  )
}

export default RemoveFeed
