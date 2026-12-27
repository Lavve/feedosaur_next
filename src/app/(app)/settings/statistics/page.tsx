import { BarChart, TrendingUp } from '@mui/icons-material'
import { List } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import ArticleChart from '@/components/statistics/ArticleChart'
import BackupsSection from '@/components/statistics/BackupsSection'
import FeedsToCheck from '@/components/statistics/FeedsToCheck'
import StatFeedRow from '@/components/statistics/StatFeedRow'
import StatSection from '@/components/statistics/StatSection'
import StatusTiles from '@/components/statistics/StatusTiles'
import StorageSection from '@/components/statistics/StorageSection'
import { STATISTICS_DAYS } from '@/constants/statistics'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getWorkerSeenAt, isWorkerRunning } from '@/lib/db/appSettings'
import { getBackups } from '@/lib/db/backups'
import { getCleanupSettings } from '@/lib/db/cleanup'
import {
  countFeeds,
  getArticlesPerDay,
  getBusiestFeeds,
  getFailingFeeds,
  getQuietFeeds,
} from '@/lib/db/statistics'
import {
  getDatabaseSize,
  getFreeDiskSpace,
  getStorageUse,
} from '@/lib/db/storage'

export const generateMetadata = createPageTitle('statistics.title')

const StatisticsPage = async () => {
  const admin = await requireAdmin()
  const t = await getTranslations('statistics')
  const days = getArticlesPerDay()
  const total = days.reduce((sum, { count }) => sum + count, 0)
  const backups = getBackups()
  const busiest = getBusiestFeeds(admin.id)

  return (
    <PageContent>
      <PageHeader title={t('title')} />
      <StatusTiles
        isRunning={isWorkerRunning()}
        workerSeenAt={getWorkerSeenAt()}
        feeds={countFeeds()}
        databaseSize={getDatabaseSize()}
        freeSpace={getFreeDiskSpace()}
      />
      <StatSection
        icon={<BarChart />}
        title={t('newArticles')}
        text={
          total > 0
            ? t('newArticlesTotal', { count: total, days: STATISTICS_DAYS })
            : t('noArticles')
        }
      >
        {total > 0 && <ArticleChart days={days} />}
      </StatSection>
      <FeedsToCheck
        failing={getFailingFeeds(admin.id)}
        quiet={getQuietFeeds(admin.id)}
        now={Date.now()}
      />
      {busiest.length > 0 && (
        <StatSection
          icon={<TrendingUp />}
          title={t('busiest')}
          text={t('busiestHelp', { days: STATISTICS_DAYS })}
        >
          <List dense disablePadding sx={{ mx: -1, mt: 0.5 }}>
            {busiest.map(feed => (
              <StatFeedRow
                key={feed.id}
                feed={feed}
                text={t('share', { count: feed.count, share: feed.share })}
              />
            ))}
          </List>
        </StatSection>
      )}
      <StorageSection use={getStorageUse()} />
      {backups.count > 0 && (
        <BackupsSection
          {...backups}
          keptCount={getCleanupSettings().keptBackups}
        />
      )}
    </PageContent>
  )
}

export default StatisticsPage
