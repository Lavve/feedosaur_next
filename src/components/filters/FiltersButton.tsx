import FilterAltOutlined from '@mui/icons-material/FilterAltOutlined'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import NextLink from '@/components/ui/NextLink'
import { ROUTES } from '@/constants/routes'

const FiltersButton = () => {
  const t = useTranslations('filters')
  return (
    <IconButton
      component={NextLink}
      href={ROUTES.filters}
      aria-label={t('title')}
      title={t('title')}
    >
      <FilterAltOutlined />
    </IconButton>
  )
}

export default FiltersButton
