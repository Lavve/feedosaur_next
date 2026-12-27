import { Newspaper, StorageOutlined, Sync } from '@mui/icons-material'
import { Box, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import StatTile from '@/components/statistics/StatTile'
import RelativeTime from '@/components/ui/RelativeTime'
import { LOW_DISK_BYTES } from '@/constants/statistics'
import { useSizeText } from '@/hooks/useSizeText'
import type { StatusTilesProps } from '@/types/components'

const StatusTiles = ({
  isRunning,
  workerSeenAt,
  feeds,
  databaseSize,
  freeSpace,
}: StatusTilesProps) => {
  const t = useTranslations('statistics')
  const formatSize = useSizeText()
  const getFeedsText = () => {
    if (feeds.failing > 0) {
      return t('failing', { count: feeds.failing })
    }
    return feeds.working + feeds.paused > 0
      ? t('allWorking', { count: feeds.working })
      : t('noFeeds')
  }

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
      <StatTile
        icon={<Sync />}
        color='sage'
        label={t('fetching')}
        value={t(isRunning ? 'running' : 'stopped')}
        hasProblem={!isRunning}
      >
        {workerSeenAt === null
          ? t('neverSeen')
          : t.rich('seen', {
              time: () => <RelativeTime time={workerSeenAt} isLong />,
            })}
      </StatTile>
      <StatTile
        icon={<Newspaper />}
        color='slate'
        label={t('feeds')}
        value={getFeedsText()}
        hasProblem={feeds.failing > 0}
      >
        {feeds.failing > 0 && t('working', { count: feeds.working })}
        {feeds.paused > 0 && (
          <Box component='span' sx={{ display: 'block' }}>
            {t('paused', { count: feeds.paused })}
          </Box>
        )}
      </StatTile>
      <StatTile
        icon={<StorageOutlined />}
        color='plum'
        label={t('database')}
        value={formatSize(databaseSize)}
        hasProblem={freeSpace !== null && freeSpace < LOW_DISK_BYTES}
      >
        {freeSpace !== null && t('freeSpace', { size: formatSize(freeSpace) })}
      </StatTile>
    </Stack>
  )
}

export default StatusTiles
