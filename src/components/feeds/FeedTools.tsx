import FilterAltOutlined from '@mui/icons-material/FilterAltOutlined'
import SellOutlined from '@mui/icons-material/SellOutlined'
import UploadFile from '@mui/icons-material/UploadFileOutlined'
import { Box, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'

/** With words, since they are not used often enough to know by their icons. */
const FeedTools = () => {
  const t = useTranslations()
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      <Button href={ROUTES.categories} startIcon={<SellOutlined />}>
        {t('categories.title')}
      </Button>
      <Button href={ROUTES.filters} startIcon={<FilterAltOutlined />}>
        {t('filters.title')}
      </Button>
      <Button href={ROUTES.importFeeds} startIcon={<UploadFile />}>
        {t('feeds.import')}
      </Button>
    </Box>
  )
}

export default FeedTools
