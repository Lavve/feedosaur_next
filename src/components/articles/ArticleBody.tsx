import FilterAltOutlined from '@mui/icons-material/FilterAltOutlined'
import MarkEmailRead from '@mui/icons-material/MarkEmailReadOutlined'
import MarkEmailUnread from '@mui/icons-material/MarkEmailUnreadOutlined'
import OpenInNew from '@mui/icons-material/OpenInNew'
import Star from '@mui/icons-material/Star'
import StarBorder from '@mui/icons-material/StarBorder'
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
  const { html, attachments = [], youTubeId } = content ?? {}
  const needsImage = content && !youTubeId && !HAS_MEDIA.test(html ?? '')
  const isEmpty = content && !html && !youTubeId && attachments.length === 0

  return (
    <Box sx={{ px: 2, pb: 1 }}>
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
      {attachments.length > 0 && <AttachmentList attachments={attachments} />}
      <Stack
        direction='row'
        sx={{
          mt: 2,
          gap: 2,
          flexWrap: 'wrap',
          alignItems: 'center',
          borderTop: 1,
          borderColor: 'divider',
          pt: 1,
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
            <MarkEmailUnread sx={{ fontSize: '1.25rem' }} />
          ) : (
            <MarkEmailRead sx={{ fontSize: '1.25rem' }} />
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
