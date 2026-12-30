import {
  FilterAltOutlined,
  MarkEmailReadOutlined,
  MarkEmailUnreadOutlined,
  OpenInNew,
  Star,
  StarBorder,
} from '@mui/icons-material'
import { Box, IconButton, Skeleton, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import ArticleLeadImage from '@/components/articles/ArticleLeadImage'
import AttachmentList from '@/components/attachments/AttachmentList'
import YouTubePlayer from '@/components/attachments/YouTubePlayer'
import { ROUTES } from '@/constants/routes'
import type { ArticleBodyProps } from '@/types/components'

const HAS_MEDIA = /<(?:iframe|img|video)\b/

const ArticleBody = ({
  article,
  content,
  onToggleRead,
  onToggleSaved,
}: ArticleBodyProps) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const tFilters = useTranslations('filters')
  const { url, imageUrl, isRead, isSaved } = article
  const {
    html,
    attachments = [],
    audioPositions = {},
    youTubeId,
  } = content ?? {}
  const needsImage = content && !youTubeId && !HAS_MEDIA.test(html ?? '')
  const isEmpty = content && !html && !youTubeId && attachments.length === 0

  return (
    <Box sx={{ px: 2, pb: 0 }}>
      {youTubeId && <YouTubePlayer videoId={youTubeId} title={article.title} />}
      {imageUrl && needsImage && <ArticleLeadImage src={imageUrl} />}
      {!content && <Skeleton variant='rounded' height={120} />}
      {isEmpty && <Typography color='secondary'>{t('noText')}</Typography>}
      {html && (
        <div
          className='article-text'
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized before it was saved, in sanitizeArticle.ts
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
      {attachments.length > 0 && (
        <AttachmentList
          attachments={attachments}
          audioPositions={audioPositions}
          article={article}
        />
      )}
      <Stack
        direction='row'
        sx={{
          mt: 2,
          gap: 2,
          position: 'sticky',
          bottom: 0,
          bgcolor: 'background.paper',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'var(--article-actions-side, flex-start)',
          '& > :nth-child(3)': { ml: 'var(--article-actions-split, 0)' },
          borderTop: 1,
          borderColor: 'divider',
          py: 1,
        }}
      >
        <IconButton
          onClick={() => onToggleRead(article)}
          aria-pressed={isRead}
          aria-label={isRead ? t('markUnread') : t('markRead')}
          size='small'
          color='primary'
        >
          {isRead ? (
            <MarkEmailUnreadOutlined sx={{ fontSize: '1.25rem' }} />
          ) : (
            <MarkEmailReadOutlined sx={{ fontSize: '1.25rem' }} />
          )}
        </IconButton>
        <IconButton
          onClick={() => onToggleSaved(article)}
          aria-pressed={isSaved}
          aria-label={tCommon(isSaved ? 'saved' : 'save')}
          size='small'
          color='primary'
        >
          {isSaved ? (
            <Star sx={{ fontSize: '1.25rem' }} />
          ) : (
            <StarBorder sx={{ fontSize: '1.25rem' }} />
          )}
        </IconButton>
        <IconButton
          href={`${ROUTES.newFilter}?article=${article.id}`}
          size='small'
          color='primary'
          aria-label={tFilters('createFrom')}
        >
          <FilterAltOutlined sx={{ fontSize: '1.25rem' }} />
        </IconButton>
        {url && (
          <IconButton
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            size='small'
            color='primary'
            aria-label={t('open')}
          >
            <OpenInNew sx={{ fontSize: '1.25rem' }} />
          </IconButton>
        )}
      </Stack>
    </Box>
  )
}

export default ArticleBody
