import EditOutlined from '@mui/icons-material/EditOutlined'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'

const EditProfileButton = () => {
  const t = useTranslations('profile')
  return (
    <IconButton href={ROUTES.profile} aria-label={t('edit')}>
      <EditOutlined fontSize='small' />
    </IconButton>
  )
}

export default EditProfileButton
