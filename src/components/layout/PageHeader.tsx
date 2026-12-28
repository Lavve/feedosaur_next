import { ArrowBack } from '@mui/icons-material'
import { Box, IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageTitle from '@/components/layout/PageTitle'
import BackLink from '@/components/ui/BackLink'
import SiteLink from '@/components/ui/SiteLink'
import type { PageHeaderProps } from '@/types/components'

const PageHeader = ({
  title,
  backHref,
  siteUrl,
  children,
}: PageHeaderProps) => {
  const t = useTranslations('common')

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 48 }}>
      {backHref && (
        <IconButton
          component={BackLink}
          href={backHref}
          aria-label={t('back')}
          edge='start'
        >
          <ArrowBack />
        </IconButton>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <PageTitle title={title} hasMenu={!backHref} />
        {siteUrl && <SiteLink url={siteUrl} />}
      </Box>
      {children}
    </Box>
  )
}

export default PageHeader
