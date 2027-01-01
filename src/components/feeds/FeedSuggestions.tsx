'use client'

import { LightbulbOutlined } from '@mui/icons-material'
import { Box, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedSuggestionRow from '@/components/feeds/FeedSuggestionRow'
import SettingGroup from '@/components/settings/SettingGroup'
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
    <SettingGroup
      icon={<LightbulbOutlined />}
      title={t('listTitle')}
      text={t(suggestions.length > 0 ? 'help' : 'nothing')}
      action={
        <Button
          variant='outlined'
          disabled={!hasHidden}
          href={ROUTES.hiddenSuggestions(origin)}
          sx={{ flexShrink: 0 }}
        >
          {t('hiddenTitle')}
        </Button>
      }
    >
      {suggestions.length > 0 && (
        <Box component='ul' sx={{ listStyle: 'none', m: 0, p: 0 }}>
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
        </Box>
      )}
    </SettingGroup>
  )
}

export default FeedSuggestions
