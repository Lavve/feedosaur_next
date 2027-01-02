import { AutoAwesome, AutoAwesomeOutlined } from '@mui/icons-material'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { SummaryButtonProps } from '@/types/components'

const SummaryButton = ({
  article,
  summary,
  noSummary,
  iconSize,
  onToggle,
}: SummaryButtonProps) => {
  const t = useTranslations('articles')
  const Icon = summary ? AutoAwesome : AutoAwesomeOutlined

  return (
    <IconButton
      size='small'
      color='primary'
      loading={summary === 'checking' || summary === 'loading'}
      onClick={() => onToggle(article, summary, noSummary)}
      // It can still be pressed, which tells why it cannot be used
      aria-disabled={noSummary !== null}
      aria-pressed={summary !== null}
      aria-label={t(summary ? 'hideSummary' : 'summarize')}
      sx={noSummary ? { color: 'action.disabled' } : undefined}
    >
      <Icon sx={{ fontSize: iconSize }} />
    </IconButton>
  )
}

export default SummaryButton
