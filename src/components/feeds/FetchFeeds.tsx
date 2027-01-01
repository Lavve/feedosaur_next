'use client'

import { CloudDownloadOutlined } from '@mui/icons-material'
import { IconButton, Tooltip } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useFetch } from '@/providers/FetchProvider'

const FetchFeeds = () => {
  const t = useTranslations('feeds')
  const { fetchNow, resume, isFetching } = useFetch()
  const [isAsking, setIsAsking] = useState(false)

  useEffect(() => {
    resume()
  }, [resume])

  const confirm = () => {
    setIsAsking(false)
    fetchNow()
  }

  return (
    <>
      <Tooltip title={t('fetchAll')}>
        <span>
          <IconButton
            color='tinted'
            onClick={() => setIsAsking(true)}
            loading={isFetching}
            aria-label={t('fetchAll')}
          >
            <CloudDownloadOutlined />
          </IconButton>
        </span>
      </Tooltip>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('fetchAllTitle')}
        text={t('fetchAllText')}
        confirmLabel={t('fetchAllConfirm')}
        isDanger={false}
        onCancel={() => setIsAsking(false)}
        onConfirm={confirm}
      />
    </>
  )
}

export default FetchFeeds
