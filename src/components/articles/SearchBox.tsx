import { Box, Button, LinearProgress, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import SearchHit from '@/components/articles/SearchHit'
import SearchField from '@/components/ui/SearchField'
import { MAX_SEARCH_LENGTH } from '@/constants/articles'
import { useSearchHits } from '@/hooks/articles/useSearchHits'
import type { SearchBoxProps } from '@/types/components'
import { hasShortWord } from '@/utils/hasShortWord'

const SearchBox = ({ onShowHits }: SearchBoxProps) => {
  const t = useTranslations('search')
  const tEmpty = useTranslations('articles.empty')
  const listId = useId()
  const {
    field,
    hits,
    count,
    isSearching,
    activeIndex,
    setActiveIndex,
    onHitKeyDown,
    showAll,
    showHit,
  } = useSearchHits(onShowHits)
  const hasHits = hits !== null && hits.length > 0
  const getHitId = (index: number) => `${listId}-${index}`

  return (
    <>
      <Box
        component='search'
        sx={{ display: 'block', position: 'relative', flexShrink: 0, p: 1.5 }}
      >
        <SearchField
          {...field}
          label={t('field')}
          maxLength={MAX_SEARCH_LENGTH}
          autoFocus
          combobox={{
            role: 'combobox',
            'aria-autocomplete': 'list',
            'aria-expanded': hasHits,
            'aria-controls': hasHits ? listId : undefined,
            'aria-activedescendant':
              activeIndex >= 0 ? getHitId(activeIndex) : undefined,
          }}
        />
        {isSearching && (
          <LinearProgress
            aria-label={t('searching')}
            sx={{ position: 'absolute', insetInline: 0, bottom: 0, height: 2 }}
          />
        )}
      </Box>
      {hasHits && (
        <>
          <List
            id={listId}
            role='listbox'
            aria-label={t('hits')}
            component='div'
            disablePadding
            sx={{ overflowY: 'auto' }}
          >
            {hits.map((article, index) => (
              <SearchHit
                key={article.id}
                id={getHitId(index)}
                article={article}
                isActive={index === activeIndex}
                onFocus={() => setActiveIndex(index)}
                onBlur={() => setActiveIndex(-1)}
                onKeyDown={onHitKeyDown}
                onClick={() => showHit(article)}
              />
            ))}
          </List>
          <Button
            onClick={showAll}
            fullWidth
            sx={{ flexShrink: 0, borderRadius: 0 }}
          >
            {t('showAll', { count })}
          </Button>
        </>
      )}
      <Typography
        role='status'
        color='secondary'
        sx={{ px: 2, pb: 2, textAlign: 'center', '&:empty': { p: 0 } }}
      >
        {hits?.length === 0 && !isSearching
          ? tEmpty(
              hasShortWord(field.value) ? 'notFoundShortText' : 'notFoundText'
            )
          : null}
      </Typography>
    </>
  )
}

export default SearchBox
