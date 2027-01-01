import { BarChart, TrendingUp } from '@mui/icons-material'
import { List } from '@mui/material'
import { getTranslations } from 'next-intl/server'
import PageColumns from '@/components/layout/PageColumns'
import PageContent from '@/components/layout/PageContent'
import PageHeader from '@/components/layout/PageHeader'
import ArticleChart from '@/components/statistics/ArticleChart'
import FeedsToCheck from '@/components/statistics/FeedsToCheck'
import StatFeedRow from '@/components/statistics/StatFeedRow'
import StatusTiles from '@/components/statistics/StatusTiles'
import StorageSection from '@/components/statistics/StorageSection'
import PageSection from '@/components/ui/PageSection'
import { STATISTICS_DAYS } from '@/constants/statistics'
import { createPageTitle } from '@/i18n/pageTitle'
import { requireAdmin } from '@/lib/auth/session'
import { getWorkerSeenAt, isWorkerRunning } from '@/lib/db/appSettings'
import { getBackups } from '@/lib/db/backups'
import { getFetchCounts } from '@/lib/db/fetchCounts'
import {
  countFeeds,
  getArticlesPerDay,
  getBusiestFeeds,
  getFailingFeeds,
  getFeedQueue,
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
  const failing = getFailingFeeds(admin.id)
  const quiet = getQuietFeeds(admin.id)
  const busiest = getBusiestFeeds(admin.id)

  return (
    <PageContent hasColumns>
      <PageHeader title={t('title')} />
      <StatusTiles
        isRunning={isWorkerRunning()}
        workerSeenAt={getWorkerSeenAt()}
        fetches={getFetchCounts()}
        queue={getFeedQueue()}
        feeds={countFeeds()}
        databaseSize={getDatabaseSize()}
        freeSpace={getFreeDiskSpace()}
      />
      <PageColumns
        left={
          <>
            {failing.length + quiet.length > 0 && (
              <FeedsToCheck failing={failing} quiet={quiet} now={Date.now()} />
            )}
            <PageSection
              icon={<BarChart />}
              title={t('newArticles')}
              text={
                total > 0
                  ? t('newArticlesTotal', {
                      count: total,
                      days: STATISTICS_DAYS,
                    })
                  : t('noArticles')
              }
            >
              {total > 0 && <ArticleChart days={days} />}
            </PageSection>
          </>
        }
        right={
          <>
            {busiest.length > 0 && (
              <PageSection
                icon={<TrendingUp />}
                title={t('busiest')}
                text={t('busiestHelp', { days: STATISTICS_DAYS })}
              >
                <List dense disablePadding sx={{ mx: -1, mt: 0.5 }}>
                  {busiest.map(feed => (
                    <StatFeedRow
                      key={feed.id}
                      feed={feed}
                      text={t('share', {
                        count: feed.count,
                        share: feed.share,
                      })}
                    />
                  ))}
                </List>
              </PageSection>
            )}
            <StorageSection use={getStorageUse()} backups={getBackups()} />
          </>
        }
      />
    </PageContent>
  )
}

export default StatisticsPage
