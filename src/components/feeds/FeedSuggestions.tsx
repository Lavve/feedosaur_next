'use client'

import { Button, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedSuggestionRow from '@/components/feeds/FeedSuggestionRow'
import { ROUTES } from '@/constants/routes'
import { useHideSuggestions } from '@/hooks/feeds/useHideSuggestions'
import { useMarkSuggestionsSeen } from '@/hooks/feeds/useMarkSuggestionsSeen'
import type { FeedSuggestionsProps } from '@/types/components'

const FeedSuggestions = ({
  suggestions,
  hasHidden,
  origin,
}: FeedSuggestionsProps) => {
  const t = useTranslations('feeds.suggestions')
  const { isPending, change } = useHideSuggestions()
  useMarkSuggestionsSeen(suggestions.some(({ isNew }) => isNew))

  return (
    <>
      <Typography variant='body2' color='secondary'>
        {t(suggestions.length > 0 ? 'help' : 'nothing')}
      </Typography>
      <Button
        variant='outlined'
        disabled={!hasHidden}
        href={ROUTES.hiddenSuggestions(origin)}
        sx={{ alignSelf: 'flex-end' }}
      >
        {t('hiddenTitle')}
      </Button>
      <List disablePadding>
        {suggestions.map(suggestion => (
          <FeedSuggestionRow
            key={suggestion.host}
            suggestion={suggestion}
            isDisabled={isPending}
            onHide={({ host, title }) =>
              change([host], true, t('hidden', { title }))
            }
          />
        ))}
      </List>
    </>
  )
}

export default FeedSuggestions
