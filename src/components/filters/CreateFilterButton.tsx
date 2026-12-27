import FilterAltOutlined from '@mui/icons-material/FilterAltOutlined'
import { Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import type { CreateFilterButtonProps } from '@/types/components'

/** Opens a new filter that is filled in from an article or a feed. */
const CreateFilterButton = ({ from, id }: CreateFilterButtonProps) => {
  const t = useTranslations('filters')

  return (
    <Button
      href={`${ROUTES.newFilter}?${from}=${id}`}
      startIcon={<FilterAltOutlined />}
    >
      {t('createFrom')}
    </Button>
  )
}

export default CreateFilterButton
