import { FileDownloadOutlined } from '@mui/icons-material'
import { Button, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SectionHeading from '@/components/ui/SectionHeading'
import { API_ROUTES } from '@/constants/routes'
import type { ExportFeedsProps } from '@/types/components'

const ExportFeeds = ({ hasFeeds }: ExportFeedsProps) => {
  const t = useTranslations('feeds')

  return (
    <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
      <SectionHeading
        icon={<FileDownloadOutlined />}
        title={t('exportTitle')}
      />
      <Typography color='secondary'>{t('exportHelp')}</Typography>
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
    </Stack>
  )
}

export default ExportFeeds
