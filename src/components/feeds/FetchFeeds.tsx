'use client'

import CloudDownloadOutlined from '@mui/icons-material/CloudDownloadOutlined'
import { IconButton, Tooltip } from '@mui/material'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useFetchNow } from '@/hooks/feeds/useFetchNow'

const FetchFeeds = () => {
  const t = useTranslations('feeds')
  const router = useRouter()
  const { fetchNow, isFetching } = useFetchNow(() => router.refresh())

  return (
    <Tooltip title={t('fetchAll')}>
      <span>
        <IconButton
          onClick={fetchNow}
          loading={isFetching}
          aria-label={t('fetchAll')}
        >
          <CloudDownloadOutlined />
        </IconButton>
      </span>
    </Tooltip>
  )
}

export default FetchFeeds
