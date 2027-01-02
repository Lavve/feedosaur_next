import {
  FilterAltOutlined,
  MarkEmailReadOutlined,
  MarkEmailUnreadOutlined,
  OpenInNew,
  Star,
  StarBorder,
} from '@mui/icons-material'
import { IconButton } from '@mui/material'
import { useTranslations } from 'next-intl'
import SummaryButton from '@/components/articles/SummaryButton'
import { ROUTES } from '@/constants/routes'
import type { ArticleButtonProps } from '@/types/components'

const ArticleButton = ({
  action,
  article,
  summary,
  noSummary,
  iconSize,
  onToggleRead,
  onToggleSaved,
  onToggleSummary,
}: ArticleButtonProps) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const tFilters = useTranslations('filters')
  const { id, url, isRead, isSaved } = article
  const look = { size: 'small', color: 'primary' } as const
  const icon = { fontSize: iconSize }

  switch (action) {
    case 'read':
      return (
        <IconButton
          {...look}
          onClick={() => onToggleRead(article)}
          aria-pressed={isRead}
          aria-label={isRead ? t('markUnread') : t('markRead')}
        >
          {isRead ? (
            <MarkEmailUnreadOutlined sx={icon} />
          ) : (
            <MarkEmailReadOutlined sx={icon} />
          )}
        </IconButton>
      )
    case 'save':
      return (
        <IconButton
          {...look}
          onClick={() => onToggleSaved(article)}
          aria-pressed={isSaved}
          aria-label={tCommon(isSaved ? 'saved' : 'save')}
        >
          {isSaved ? <Star sx={icon} /> : <StarBorder sx={icon} />}
        </IconButton>
      )
    case 'filter':
      return (
        <IconButton
          {...look}
          href={`${ROUTES.newFilter}?article=${id}`}
          aria-label={tFilters('createFrom')}
        >
          <FilterAltOutlined sx={icon} />
        </IconButton>
      )
    case 'summarize':
      return (
        <SummaryButton
          article={article}
          summary={summary}
          noSummary={noSummary}
          iconSize={iconSize}
          onToggle={onToggleSummary}
        />
      )
    case 'open':
      return (
        url && (
          <IconButton
            {...look}
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={t('open')}
          >
            <OpenInNew sx={icon} />
          </IconButton>
        )
      )
  }
}

export default ArticleButton
