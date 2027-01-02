'use client'

import { CloudDownloadOutlined } from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import TitledIconButton from '@/components/ui/TitledIconButton'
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
      <TitledIconButton
        color='tinted'
        onClick={() => setIsAsking(true)}
        loading={isFetching}
        title={t('fetchAll')}
      >
        <CloudDownloadOutlined />
      </TitledIconButton>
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
