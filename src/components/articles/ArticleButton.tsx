import {
  DraftsOutlined,
  FilterAltOutlined,
  MarkEmailUnread,
  OpenInNew,
  Star,
  StarBorder,
} from '@mui/icons-material'
import { useTranslations } from 'next-intl'
import SummaryButton from '@/components/articles/SummaryButton'
import TitledIconButton from '@/components/ui/TitledIconButton'
import { ROUTES } from '@/constants/routes'
import type { ArticleButtonProps } from '@/types/components'

const ArticleButton = ({
  action,
  article,
  summary,
  noSummary,
  iconSize,
  isOpen,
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
        <TitledIconButton
          {...look}
          onClick={() => onToggleRead(article)}
          // In a closed list nearly every row would be marked
          isMarked={isOpen && !isRead}
          title={isRead ? t('markUnread') : t('markRead')}
        >
          {isRead ? (
            <DraftsOutlined sx={icon} />
          ) : (
            <MarkEmailUnread sx={icon} />
          )}
        </TitledIconButton>
      )
    case 'save':
      return (
        <TitledIconButton
          {...look}
          onClick={() => onToggleSaved(article)}
          isMarked={isSaved}
          title={isSaved ? t('unsave') : tCommon('save')}
        >
          {isSaved ? <Star sx={icon} /> : <StarBorder sx={icon} />}
        </TitledIconButton>
      )
    case 'filter':
      return (
        <TitledIconButton
          {...look}
          href={`${ROUTES.newFilter}?article=${id}`}
          title={tFilters('createFrom')}
        >
          <FilterAltOutlined sx={icon} />
        </TitledIconButton>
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
          <TitledIconButton
            {...look}
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            title={t('open')}
          >
            <OpenInNew sx={icon} />
          </TitledIconButton>
        )
      )
  }
}

export default ArticleButton
