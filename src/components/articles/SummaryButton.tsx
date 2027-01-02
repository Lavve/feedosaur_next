import { AutoAwesome, AutoAwesomeOutlined } from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import TitledIconButton from '@/components/ui/TitledIconButton'
import type { SummaryButtonProps } from '@/types/components'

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
    <TitledIconButton
      size='small'
      color='primary'
      loading={summary === 'checking' || summary === 'loading'}
      onClick={() => onToggle(article, summary, noSummary)}
      // It can still be pressed, which tells why it cannot be used
      aria-disabled={noSummary !== null}
      aria-pressed={summary !== null}
      title={t(summary ? 'hideSummary' : label)}
      isMarked={hasSummary}
      sx={{ color: noSummary ? 'action.disabled' : undefined }}
    >
      <Icon sx={{ fontSize: iconSize }} />
    </TitledIconButton>
  )
}

export default SummaryButton
