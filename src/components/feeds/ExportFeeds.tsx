import { FileDownloadOutlined } from '@mui/icons-material'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import { API_ROUTES } from '@/constants/routes'
import type { ExportFeedsProps } from '@/types/components'

const ExportFeeds = ({ hasFeeds }: ExportFeedsProps) => {
  const t = useTranslations('feeds')

  return (
    <SettingGroup
      icon={<FileDownloadOutlined />}
      title={t('exportTitle')}
      text={t('exportHelp')}
      action={
        <Button
          // A file and not a page, so next/link cannot open it
          component='a'
          href={API_ROUTES.exportFeeds}
          download
          disabled={!hasFeeds}
          variant='contained'
        >
          {t('export')}
        </Button>
      }
    />
  )
}

export default ExportFeeds
