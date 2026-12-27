'use client'

import { Box, LinearProgress } from '@mui/material'
import { useTranslations } from 'next-intl'
import SearchField from '@/components/ui/SearchField'
import { MAX_SEARCH_LENGTH } from '@/constants/articles'
import { useSearchArticles } from '@/hooks/articles/useSearchArticles'

const ArticleSearchField = () => {
  const t = useTranslations('search')
  const { isSearching, ...field } = useSearchArticles()

  return (
    <Box
      component='search'
      sx={{
        display: 'block',
        position: 'relative',
        px: 2,
        py: 1.5,
        borderBottom: 1,
        borderColor: 'divider',
      }}
    >
      <Box sx={{ maxWidth: 768, mx: 'auto' }}>
        <SearchField
          {...field}
          label={t('field')}
          maxLength={MAX_SEARCH_LENGTH}
        />
      </Box>
      {isSearching && (
        <LinearProgress
          aria-label={t('searching')}
          sx={{ position: 'absolute', insetInline: 0, bottom: 0, height: 2 }}
        />
      )}
    </Box>
  )
}

export default ArticleSearchField
