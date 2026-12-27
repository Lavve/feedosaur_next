import { Box, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { NewArticlesButtonProps } from '@/types/components'

const NewArticlesButton = ({
  count,
  onClick,
  isRepeated = false,
}: NewArticlesButtonProps) => {
  const t = useTranslations('articles')

  return (
    <Box role={isRepeated ? undefined : 'status'} sx={{ textAlign: 'center' }}>
      {count > 0 && (
        <Button onClick={onClick} variant='contained' sx={{ my: 1 }}>
          {t('newArticles', { count })}
        </Button>
      )}
    </Box>
  )
}

export default NewArticlesButton
