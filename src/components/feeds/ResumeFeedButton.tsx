'use client'

import { PlayArrow } from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { usePauseFeed } from '@/hooks/feeds/usePauseFeed'
import type { FeedButtonProps } from '@/types/components'

const ResumeFeedButton = ({ id, title, isPlain }: FeedButtonProps) => {
  const t = useTranslations('feeds')
  const { setPaused, isPending } = usePauseFeed({ id, title })

  return (
    <TitledIconButton
      title={t('resume')}
      color={isPlain ? 'primary' : 'tinted'}
      onClick={() => setPaused(false)}
      loading={isPending}
      aria-label={t('resumeNamed', { title })}
    >
      <PlayArrow fontSize='small' />
    </TitledIconButton>
  )
}

export default ResumeFeedButton
