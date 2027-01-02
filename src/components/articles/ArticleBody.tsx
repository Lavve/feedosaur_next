import { Box, Skeleton, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import ArticleButton from '@/components/articles/ArticleButton'
import ArticleLeadImage from '@/components/articles/ArticleLeadImage'
import SummaryBox from '@/components/articles/SummaryBox'
import AttachmentList from '@/components/attachments/AttachmentList'
import YouTubePlayer from '@/components/attachments/YouTubePlayer'
import type { ArticleBodyProps } from '@/types/components'

const HAS_MEDIA = /<(?:iframe|img|video)\b/

const ArticleBody = ({
  article,
  isOpen,
  content,
  summary,
  buttons,
  onToggleRead,
  onToggleSaved,
  onToggleSummary,
}: ArticleBodyProps) => {
  const t = useTranslations('articles')
  const { url, imageUrl } = article
  const {
    html,
    attachments = [],
    audioPositions = {},
    youTubeId,
    noSummary = null,
  } = content ?? {}
  const needsImage = content && !youTubeId && !HAS_MEDIA.test(html ?? '')
  const shown = buttons.filter(action => action !== 'open' || url)
  const secondHalf = Math.ceil(shown.length / 2) + 1
  const isEmpty = content && !html && !youTubeId && attachments.length === 0

  return (
    <Box sx={{ px: 2, pb: shown.length > 0 ? 0 : 2, bgcolor: 'inherit' }}>
      {summary && summary !== 'checking' && <SummaryBox summary={summary} />}
      {youTubeId && <YouTubePlayer videoId={youTubeId} title={article.title} />}
      {imageUrl && needsImage && <ArticleLeadImage src={imageUrl} />}
      {!content && <Skeleton variant='rounded' height={120} />}
      {isEmpty && <Typography color='secondary'>{t('noText')}</Typography>}
      {html && (
        <div
          className='article-text'
          lang={article.language}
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
      {shown.length > 0 && (
        <Stack
          direction='row'
          sx={{
            mt: 2,
            gap: 2,
            position: 'sticky',
            bottom: 0,
            bgcolor: 'inherit',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'var(--article-actions-side, flex-start)',
            [`& > :nth-child(${secondHalf})`]: {
              ml: 'var(--article-actions-split, 0)',
            },
            borderTop: 1,
            borderColor: 'divider',
            py: 1,
          }}
        >
          {shown.map(action => (
            <ArticleButton
              key={action}
              action={action}
              article={article}
              summary={summary}
              noSummary={noSummary}
              iconSize='1.25rem'
              isOpen={isOpen}
              onToggleRead={onToggleRead}
              onToggleSaved={onToggleSaved}
              onToggleSummary={onToggleSummary}
            />
          ))}
        </Stack>
      )}
    </Box>
  )
}

export default ArticleBody
