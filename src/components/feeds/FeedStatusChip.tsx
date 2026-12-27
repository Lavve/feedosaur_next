import { Pause } from '@mui/icons-material'
import { Chip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useTimeText } from '@/hooks/useTimeText'
import type { FeedStatusChipProps } from '@/types/components'

const LOOKS = {
  paused: { variant: 'outlined', icon: <Pause /> },
  waiting: { variant: 'outlined' },
  failing: { color: 'error' },
  quiet: { color: 'warning' },
  ok: { color: 'primary' },
} as const

const FeedStatusChip = ({ subscription, now }: FeedStatusChipProps) => {
  const t = useTranslations('feeds')
  const { formatDuration } = useTimeText()
  const { status, unreadCount, lastArticleAt } = subscription
  const getLabel = () => {
    switch (status) {
      case 'ok':
        return unreadCount > 0 ? t('unreadCount', { count: unreadCount }) : null
      case 'quiet':
        return t('quietFor', {
          duration: formatDuration(now - (lastArticleAt ?? now)),
        })
      default:
        return t(status)
    }
  }
  const label = getLabel()

  return (
    label && (
      <Chip
        size='small'
        label={label}
        {...LOOKS[status]}
        sx={{ flexShrink: 0 }}
      />
    )
  )
}

export default FeedStatusChip
