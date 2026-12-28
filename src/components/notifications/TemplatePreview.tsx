import { Paper, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { TemplatePreviewProps } from '@/types/components'

const TemplatePreview = ({
  template: { title, body },
}: TemplatePreviewProps) => {
  const t = useTranslations('notifications')

  return (
    <Paper component='section' variant='outlined' sx={{ p: 2 }}>
      <Typography component='h2' variant='caption' color='secondary'>
        {t('preview')}
      </Typography>
      <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
        {title}
      </Typography>
      <Typography
        variant='body2'
        sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
      >
        {body}
      </Typography>
    </Paper>
  )
}

export default TemplatePreview
