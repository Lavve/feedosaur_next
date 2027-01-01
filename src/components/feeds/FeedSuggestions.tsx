'use client'

import { LightbulbOutlined } from '@mui/icons-material'
import { Box, Button } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedSuggestionRow from '@/components/feeds/FeedSuggestionRow'
import SettingGroup from '@/components/settings/SettingGroup'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { useFeedSuggestions } from '@/hooks/feeds/useFeedSuggestions'
import { useMarkSuggestionsSeen } from '@/hooks/feeds/useMarkSuggestionsSeen'
import type { FeedSuggestionsProps } from '@/types/components'

const FeedSuggestions = ({
  suggestions,
  hiddenCount,
}: FeedSuggestionsProps) => {
  const t = useTranslations('feeds.suggestions')
  const { isPending, isAsking, ask, cancel, hide, showHidden } =
    useFeedSuggestions()
  useMarkSuggestionsSeen(suggestions.some(({ isNew }) => isNew))

  return (
    <>
      <SettingGroup
        icon={<LightbulbOutlined />}
        title={t('listTitle')}
        text={t(suggestions.length > 0 ? 'help' : 'nothing')}
        action={
          hiddenCount > 0 && (
            <Button variant='outlined' disabled={isPending} onClick={ask}>
              {t('showHidden')}
            </Button>
          )
        }
      >
        {suggestions.length > 0 && (
          <Box component='ul' sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {suggestions.map(suggestion => (
              <FeedSuggestionRow
                key={suggestion.host}
                suggestion={suggestion}
                isDisabled={isPending}
                onHide={hide}
              />
            ))}
          </Box>
        )}
      </SettingGroup>
      <ConfirmDialog
        isOpen={isAsking}
        title={t('showHidden')}
        text={t('showHiddenText', { count: hiddenCount })}
        confirmLabel={t('showHiddenConfirm')}
        isDanger={false}
        onCancel={cancel}
        onConfirm={showHidden}
      />
    </>
  )
}

export default FeedSuggestions
