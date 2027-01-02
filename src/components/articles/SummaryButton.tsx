import { AutoAwesome, AutoAwesomeOutlined } from '@mui/icons-material'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import type { SummaryButtonProps } from '@/types/components'

const MARKED =
  'color-mix(in srgb, var(--mui-palette-primary-main) 20%, transparent)'

const SummaryButton = ({
  article,
  summary,
  noSummary,
  iconSize,
  onToggle,
}: SummaryButtonProps) => {
  const t = useTranslations('articles')
  const { hasSummary } = article
  const Icon = hasSummary ? AutoAwesome : AutoAwesomeOutlined
  const label = hasSummary ? 'showSummary' : 'summarize'

  return (
    <IconButton
      size='small'
      color='primary'
      loading={summary === 'checking' || summary === 'loading'}
      onClick={() => onToggle(article, summary, noSummary)}
      // It can still be pressed, which tells why it cannot be used
      aria-disabled={noSummary !== null}
      aria-pressed={summary !== null}
      aria-label={t(summary ? 'hideSummary' : label)}
      sx={{
        color: noSummary ? 'action.disabled' : undefined,
        ...(hasSummary && {
          bgcolor: MARKED,
          // A touch counts as hover afterwards, which takes the color away
          '&:hover': { '@media (hover: none)': { bgcolor: MARKED } },
        }),
      }}
    >
      <Icon sx={{ fontSize: iconSize }} />
    </IconButton>
  )
}

export default SummaryButton
