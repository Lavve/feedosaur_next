import { TroubleshootOutlined } from '@mui/icons-material'
import { Button, List } from '@mui/material'
import { useTranslations } from 'next-intl'
import StatFeedRow from '@/components/statistics/StatFeedRow'
import StatSection from '@/components/statistics/StatSection'
import { QUIET_AFTER_MS } from '@/constants/feeds'
import { ROUTES } from '@/constants/routes'
import { DAY_MS } from '@/constants/time'
import { useTimeText } from '@/hooks/useTimeText'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { FeedsToCheckProps } from '@/types/components'

const FeedsToCheck = ({ failing, quiet, now }: FeedsToCheckProps) => {
  const t = useTranslations('statistics')
  const tFeeds = useTranslations('feeds')
  const tErrors = useTranslations('feedErrors')
  const { formatDuration } = useTimeText()
  const moreCount =
    failing.count - failing.feeds.length + (quiet.count - quiet.feeds.length)
  const isEmpty = failing.count + quiet.count === 0

  return (
    <StatSection
      icon={<TroubleshootOutlined />}
      title={t('toCheck')}
      text={
        isEmpty
          ? t('nothingToCheck')
          : t('toCheckHelp', { days: QUIET_AFTER_MS / DAY_MS })
      }
    >
      {!isEmpty && (
        <List dense disablePadding sx={{ mx: -1, mt: 0.5 }}>
          {failing.feeds.map(feed => (
            <StatFeedRow
              key={feed.id}
              feed={feed}
              text={tFeeds('failingFor', {
                reason: getFeedErrorText(tErrors, feed.errorCode),
                duration: formatDuration(now - (feed.failingSince ?? now)),
              })}
            />
          ))}
          {quiet.feeds.map(feed => (
            <StatFeedRow
              key={feed.id}
              feed={feed}
              text={tFeeds('quietFor', {
                duration: formatDuration(now - feed.lastArticleAt),
              })}
            />
          ))}
        </List>
      )}
      {moreCount > 0 && (
        <Button href={ROUTES.feeds} sx={{ mt: 1, ml: -1 }}>
          {t('moreFeeds', { count: moreCount })}
        </Button>
      )}
    </StatSection>
  )
}

export default FeedsToCheck
