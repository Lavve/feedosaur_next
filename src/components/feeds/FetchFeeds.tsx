'use client'

import { CloudDownloadOutlined } from '@mui/icons-material'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useFetch } from '@/providers/FetchProvider'

const FetchFeeds = () => {
  const t = useTranslations('feeds')
  const { fetchNow, resume, isFetching } = useFetch()

  useEffect(() => {
    resume()
  }, [resume])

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
