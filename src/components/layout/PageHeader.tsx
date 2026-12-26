import ArrowBack from '@mui/icons-material/ArrowBack'
import { Box, IconButton, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import NextLink from '@/components/ui/NextLink'
import type { PageHeaderProps } from '@/types/components'

const PageHeader = ({ title, backHref, children }: PageHeaderProps) => {
  const t = useTranslations('common')
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 48 }}>
      {backHref && (
        <IconButton
          component={NextLink}
          href={backHref}
          aria-label={t('back')}
          edge='start'
        >
          <ArrowBack />
        </IconButton>
      )}
      <Typography component='h1' variant='h5' sx={{ flex: 1, minWidth: 0 }}>
        {title}
      </Typography>
      {children}
    </Box>
  )
}

export default PageHeader
