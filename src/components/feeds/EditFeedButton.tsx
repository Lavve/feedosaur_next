import { EditOutlined } from '@mui/icons-material'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import type { EditFeedButtonProps } from '@/types/components'

const EditFeedButton = ({ id, title, from }: EditFeedButtonProps) => {
  const t = useTranslations('feeds')

  return (
    <IconButton
      color={from ? 'default' : 'tinted'}
      href={ROUTES.editFeed(id) + (from ? `?from=${from}` : '')}
      aria-label={t('editNamed', { title })}
      edge={from ? 'end' : false}
    >
      <EditOutlined fontSize='small' />
    </IconButton>
  )
}

export default EditFeedButton
