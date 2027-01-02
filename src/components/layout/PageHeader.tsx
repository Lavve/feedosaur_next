import { ArrowBack } from '@mui/icons-material'
import { Box } from '@mui/material'
import { useTranslations } from 'next-intl'
import PageTitle from '@/components/layout/PageTitle'
import BackLink from '@/components/ui/BackLink'
import SiteLink from '@/components/ui/SiteLink'
import TitledIconButton from '@/components/ui/TitledIconButton'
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
        <TitledIconButton
          component={BackLink}
          href={backHref}
          title={t('back')}
          edge='start'
        >
          <ArrowBack />
        </TitledIconButton>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <PageTitle title={title} />
        {siteUrl && <SiteLink url={siteUrl} />}
      </Box>
      {children}
    </Box>
  )
}

export default PageHeader
