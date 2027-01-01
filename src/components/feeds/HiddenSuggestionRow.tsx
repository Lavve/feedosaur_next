import { Button, ListItem, ListItemText } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { HiddenSuggestionRowProps } from '@/types/components'

const HiddenSuggestionRow = ({
  suggestion: { host, title },
  isDisabled,
  onShowAgain,
}: HiddenSuggestionRowProps) => {
  const t = useTranslations('feeds.suggestions')

  return (
    <ListItem divider disableGutters sx={{ gap: 1, px: 1 }}>
      <ListItemText
        primary={title ?? host}
        secondary={title && host}
        sx={{ overflowWrap: 'anywhere' }}
      />
      <Button
        variant='outlined'
        disabled={isDisabled}
        onClick={() => onShowAgain([host])}
        aria-label={t('showAgainNamed', { title: title ?? host })}
        sx={{ flexShrink: 0 }}
      >
        {t('showAgain')}
      </Button>
    </ListItem>
  )
}

export default HiddenSuggestionRow
