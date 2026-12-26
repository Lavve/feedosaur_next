import Bookmark from '@mui/icons-material/Bookmark'
import BookmarkBorder from '@mui/icons-material/BookmarkBorder'
import OpenInNew from '@mui/icons-material/OpenInNew'
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import type { ArticleBodyProps } from '@/types/components'

const ArticleBody = ({
  article,
  html,
  onToggleRead,
  onToggleSaved,
}: ArticleBodyProps) => {
  const { url, author, isRead, isSaved } = article
  return (
    <Box sx={{ px: 2, pb: 2 }}>
      {author && (
        <Typography variant='body2' color='secondary' sx={{ mb: 1 }}>
          By {author}
        </Typography>
      )}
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
          startIcon={isSaved ? <Bookmark /> : <BookmarkBorder />}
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
        <Button onClick={() => onToggleRead(article)}>
          {isRead ? 'Mark unread' : 'Mark read'}
        </Button>
      </Stack>
    </Box>
  )
}

export default ArticleBody
