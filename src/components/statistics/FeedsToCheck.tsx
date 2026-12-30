'use client'

import {
  ExpandLess,
  ExpandMore,
  TroubleshootOutlined,
} from '@mui/icons-material'
import { Button, List } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import StatFeedRow from '@/components/statistics/StatFeedRow'
import PageSection from '@/components/ui/PageSection'
import { QUIET_AFTER_MS } from '@/constants/feeds'
import { FEEDS_TO_CHECK_SHOWN } from '@/constants/statistics'
import { DAY_MS } from '@/constants/time'
import { useTimeText } from '@/hooks/useTimeText'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import type { FeedsToCheckProps } from '@/types/components'

const FeedsToCheck = ({ failing, quiet, now }: FeedsToCheckProps) => {
  const t = useTranslations('statistics')
  const tFeeds = useTranslations('feeds')
  const tErrors = useTranslations('feedErrors')
  const { formatDuration } = useTimeText()
  const [showsAll, setShowsAll] = useState(false)
  const rows = [
    ...failing.map(feed => ({
      feed,
      text: tFeeds('failingFor', {
        reason: getFeedErrorText(tErrors, feed.errorCode, true),
        duration: formatDuration(now - (feed.failingSince ?? now)),
      }),
    })),
    ...quiet.map(feed => ({
      feed,
      text: tFeeds('quietFor', {
        duration: formatDuration(now - feed.lastArticleAt),
      }),
    })),
  ]
  const shown = showsAll ? rows : rows.slice(0, FEEDS_TO_CHECK_SHOWN)

  return (
    <PageSection
      icon={<TroubleshootOutlined />}
      title={t('toCheck')}
      text={t('toCheckHelp', { days: QUIET_AFTER_MS / DAY_MS })}
    >
      <List dense disablePadding sx={{ mx: -1, mt: 0.5 }}>
        {shown.map(({ feed, text }) => (
          <StatFeedRow key={feed.id} feed={feed} text={text} />
        ))}
      </List>
      {rows.length > FEEDS_TO_CHECK_SHOWN && (
        <Button
          aria-expanded={showsAll}
          startIcon={showsAll ? <ExpandLess /> : <ExpandMore />}
          onClick={() => setShowsAll(!showsAll)}
          sx={{ mt: 1, ml: -1 }}
        >
          {showsAll ? t('showFewer') : t('showAll', { count: rows.length })}
        </Button>
      )}
    </PageSection>
  )
}

export default FeedsToCheck
