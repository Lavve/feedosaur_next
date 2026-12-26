import ArrowBack from '@mui/icons-material/ArrowBack'
import { Box, IconButton, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SiteLink from '@/components/ui/SiteLink'
import type { PageHeaderProps } from '@/types/components'

const PageHeader = ({
  title,
  backHref,
  phoneBackHref,
  siteUrl,
  children,
}: PageHeaderProps) => {
  const t = useTranslations('common')
  const href = backHref ?? phoneBackHref
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 48 }}>
      {href && (
        <IconButton
          href={href}
          aria-label={t('back')}
          edge='start'
          sx={{ display: backHref ? undefined : { md: 'none' } }}
        >
          <ArrowBack />
        </IconButton>
      )}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          component='h1'
          variant='h5'
          sx={{
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            // The names of feeds can be long
            WebkitLineClamp: 2,
          }}
        >
          {title}
        </Typography>
        {siteUrl && <SiteLink url={siteUrl} />}
      </Box>
      {children}
    </Box>
  )
}

export default PageHeader
