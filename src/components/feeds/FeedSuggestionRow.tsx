import { Box, Button, Typography } from '@mui/material'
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
    <Box
      component='li'
      sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}
    >
      <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        <Typography>{title}</Typography>
        <Typography variant='body2' color='secondary'>
          {host}
          <br />
          {feedCount > 1
            ? t('fromFeeds', { count: feedCount })
            : t('fromArticles', { count: articleCount })}
        </Typography>
      </Box>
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
    </Box>
  )
}

export default FeedSuggestionRow
