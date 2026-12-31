import { VisibilityOutlined } from '@mui/icons-material'
import { Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import SettingGroup from '@/components/settings/SettingGroup'
import type { TemplatePreviewProps } from '@/types/components'

const TemplatePreview = ({
  template: { title, body },
}: TemplatePreviewProps) => {
  const t = useTranslations('notifications')

  return (
    <SettingGroup icon={<VisibilityOutlined />} title={t('preview')}>
      <div>
        <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>
          {title}
        </Typography>
        <Typography
          variant='body2'
          sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
        >
          {body}
        </Typography>
      </div>
    </SettingGroup>
  )
}

export default TemplatePreview
