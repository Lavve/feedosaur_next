import { EditOutlined } from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { ROUTES } from '@/constants/routes'
import type { EditFeedButtonProps } from '@/types/components'

const EditFeedButton = ({ id, title, from }: EditFeedButtonProps) => {
  const t = useTranslations('feeds')

  return (
    <TitledIconButton
      color={from ? 'default' : 'tinted'}
      href={ROUTES.editFeed(id) + (from ? `?from=${from}` : '')}
      title={t('editNamed', { title })}
      edge={from ? 'end' : false}
    >
      <EditOutlined fontSize='small' />
    </TitledIconButton>
  )
}

export default EditFeedButton
