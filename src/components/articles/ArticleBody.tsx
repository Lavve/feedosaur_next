import MarkEmailRead from '@mui/icons-material/MarkEmailReadOutlined'
import MarkEmailUnread from '@mui/icons-material/MarkEmailUnreadOutlined'
import OpenInNew from '@mui/icons-material/OpenInNew'
import Star from '@mui/icons-material/Star'
import StarBorder from '@mui/icons-material/StarBorder'
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import ArticleLeadImage from '@/components/articles/ArticleLeadImage'
import type { ArticleBodyProps } from '@/types/components'

const HAS_MEDIA = /<(?:iframe|img|video)\b/

const ArticleBody = ({
  article,
  html,
  onToggleRead,
  onToggleSaved,
}: ArticleBodyProps) => {
  const { url, author, imageUrl, isRead, isSaved } = article
  const needsImage = html !== undefined && !HAS_MEDIA.test(html ?? '')
  return (
    <Box sx={{ px: 2, pb: 2 }}>
      {author && (
        <Typography variant='body2' color='secondary' sx={{ mb: 1 }}>
          By {author}
        </Typography>
      )}
      {imageUrl && needsImage && <ArticleLeadImage src={imageUrl} />}
      {html === undefined && <Skeleton variant='rounded' height={120} />}
      {html === null && (
        <Typography color='secondary'>
          The feed has no text for this article.
        </Typography>
      )}
      {html && (
        <div
          className='article-text'
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized before it was saved, in sanitizeArticle.ts
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
      <Stack
        direction='row'
        sx={{ mt: 2, gap: 1, flexWrap: 'wrap', alignItems: 'center' }}
      >
        <Button
          onClick={() => onToggleSaved(article)}
          aria-pressed={isSaved}
          startIcon={isSaved ? <Star /> : <StarBorder />}
        >
          {isSaved ? 'Saved' : 'Save'}
        </Button>
        {url && (
          <Button
            href={url}
            target='_blank'
            rel='noopener noreferrer'
            startIcon={<OpenInNew />}
          >
            Open
          </Button>
        )}
        <Button
          onClick={() => onToggleRead(article)}
          startIcon={isRead ? <MarkEmailUnread /> : <MarkEmailRead />}
        >
          {isRead ? 'Mark unread' : 'Mark read'}
        </Button>
      </Stack>
    </Box>
  )
}

export default ArticleBody
