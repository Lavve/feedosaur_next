import EditOutlined from '@mui/icons-material/EditOutlined'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'
import type { EditFeedButtonProps } from '@/types/components'

const EditFeedButton = ({ id, title, from }: EditFeedButtonProps) => {
  const t = useTranslations('feeds')
  return (
    <IconButton
      component={NextLink}
      href={ROUTES.editFeed(id) + (from ? `?from=${from}` : '')}
      aria-label={t('editNamed', { title })}
      edge='end'
    >
      <EditOutlined fontSize='small' />
    </IconButton>
  )
}

export default EditFeedButton
