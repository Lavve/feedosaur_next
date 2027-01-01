'use client'

import { Button, List, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import HiddenSuggestionRow from '@/components/feeds/HiddenSuggestionRow'
import FormActions from '@/components/ui/FormActions'
import SearchField from '@/components/ui/SearchField'
import SelectionBar from '@/components/ui/SelectionBar'
import SelectRow from '@/components/ui/SelectRow'
import { MIN_FEEDS_TO_FIND } from '@/constants/feeds'
import { useHiddenSuggestions } from '@/hooks/feeds/useHiddenSuggestions'
import type { HiddenSuggestionsProps } from '@/types/components'

const HiddenSuggestions = ({ suggestions }: HiddenSuggestionsProps) => {
  const t = useTranslations('feeds.suggestions')
  const {
    query,
    setQuery,
    handleKeyDown,
    found,
    isSelecting,
    chosen,
    toggle,
    toggleAll,
    start,
    stop,
    isPending,
    showAgain,
  } = useHiddenSuggestions(suggestions)

  return (
    <>
      <Typography variant='body2' color='secondary'>
        {t(suggestions.length > 0 ? 'hiddenHelp' : 'nothingHidden')}
      </Typography>
      {(suggestions.length >= MIN_FEEDS_TO_FIND || query) && (
        <SearchField
          label={t('search')}
          value={query}
          onChange={({ target }) => setQuery(target.value)}
          onKeyDown={handleKeyDown}
          onClear={() => setQuery('')}
        />
      )}
      {suggestions.length > 0 && (
        <SelectionBar
          isSelecting={isSelecting}
          count={chosen.length}
          total={found.length}
          onToggleAll={toggleAll}
          onStart={start}
          onStop={stop}
        />
      )}
      <Typography
        color='secondary'
        role='status'
        sx={{ display: query && found.length === 0 ? undefined : 'none' }}
      >
        {query && found.length === 0 && t('searchNothing', { query })}
      </Typography>
      <List disablePadding>
        {found.map(suggestion =>
          isSelecting ? (
            <SelectRow
              key={suggestion.host}
              id={suggestion.host}
              title={suggestion.title ?? suggestion.host}
              text={suggestion.title ? suggestion.host : undefined}
              isChosen={chosen.includes(suggestion.host)}
              isDimmed={false}
              onToggle={toggle}
            />
          ) : (
            <HiddenSuggestionRow
              key={suggestion.host}
              suggestion={suggestion}
              isDisabled={isPending}
              onShowAgain={showAgain}
            />
          )
        )}
      </List>
      {isSelecting && (
        <FormActions>
          <Button
            variant='outlined'
            disabled={chosen.length === 0 || isPending}
            onClick={() => showAgain(chosen)}
          >
            {t('showAgain')}
          </Button>
        </FormActions>
      )}
    </>
  )
}

export default HiddenSuggestions
