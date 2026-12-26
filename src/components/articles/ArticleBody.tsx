import MarkEmailRead from '@mui/icons-material/MarkEmailReadOutlined'
import MarkEmailUnread from '@mui/icons-material/MarkEmailUnreadOutlined'
import OpenInNew from '@mui/icons-material/OpenInNew'
import Star from '@mui/icons-material/Star'
import StarBorder from '@mui/icons-material/StarBorder'
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import ArticleLeadImage from '@/components/articles/ArticleLeadImage'
import AttachmentList from '@/components/attachments/AttachmentList'
import YouTubePlayer from '@/components/attachments/YouTubePlayer'
import CreateFilterButton from '@/components/filters/CreateFilterButton'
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
          gap: 1,
          flexWrap: 'wrap',
          alignItems: 'center',
          borderTop: 1,
          borderColor: 'divider',
          pt: 1,
        }}
      >
        <Button
          onClick={() => onToggleSaved(article)}
          aria-pressed={isSaved}
          startIcon={isSaved ? <Star /> : <StarBorder />}
        >
          {tCommon(isSaved ? 'saved' : 'save')}
        </Button>
        {url && (
          <Button
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            startIcon={<OpenInNew />}
          >
            {t('open')}
          </Button>
        )}
        <Button
          onClick={() => onToggleRead(article)}
          startIcon={isRead ? <MarkEmailUnread /> : <MarkEmailRead />}
        >
          {t(isRead ? 'markUnread' : 'markRead')}
        </Button>
        <CreateFilterButton from='article' id={article.id} />
      </Stack>
    </Box>
  )
}

export default ArticleBody
