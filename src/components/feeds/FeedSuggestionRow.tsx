import { Button, ListItem, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import { ROUTES } from '@/constants/routes'
import type { FeedSuggestionRowProps } from '@/types/components'

const FeedSuggestionRow = ({
  suggestion,
  isDisabled,
  onHide,
}: FeedSuggestionRowProps) => {
  const t = useTranslations('feeds.suggestions')
  const { host, title, feedUrl, feedCount, articleCount } = suggestion

  return (
    <ListItem divider disableGutters sx={{ gap: 1, px: 1 }}>
      <ListItemText
        primary={title}
        secondary={
          <>
            {host}
            <br />
            {feedCount > 1
              ? t('fromFeeds', { count: feedCount })
              : t('fromArticles', { count: articleCount })}
          </>
        }
        sx={{ overflowWrap: 'anywhere' }}
      />
      <Button
        disabled={isDisabled}
        onClick={() => onHide(suggestion)}
        aria-label={t('hideNamed', { title })}
      >
        {t('hide')}
      </Button>
      <Button
        variant='outlined'
        href={ROUTES.suggestedFeed(feedUrl)}
        aria-label={t('showNamed', { title })}
      >
        {t('show')}
      </Button>
    </ListItem>
  )
}

export default FeedSuggestionRow
