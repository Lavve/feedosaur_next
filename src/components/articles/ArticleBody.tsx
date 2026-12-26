import MarkEmailRead from '@mui/icons-material/MarkEmailReadOutlined'
import MarkEmailUnread from '@mui/icons-material/MarkEmailUnreadOutlined'
import OpenInNew from '@mui/icons-material/OpenInNew'
import Star from '@mui/icons-material/Star'
import StarBorder from '@mui/icons-material/StarBorder'
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import ArticleLeadImage from '@/components/articles/ArticleLeadImage'
import CreateFilterButton from '@/components/filters/CreateFilterButton'
import type { ArticleBodyProps } from '@/types/components'

const HAS_MEDIA = /<(?:iframe|img|video)\b/

const ArticleBody = ({
  article,
  html,
  onToggleRead,
  onToggleSaved,
}: ArticleBodyProps) => {
  const t = useTranslations('articles')
  const tCommon = useTranslations('common')
  const { url, imageUrl, isRead, isSaved } = article
  const needsImage = html !== undefined && !HAS_MEDIA.test(html ?? '')
  return (
    <Box sx={{ px: 2, pb: 1 }}>
      {imageUrl && needsImage && <ArticleLeadImage src={imageUrl} />}
      {html === undefined && <Skeleton variant='rounded' height={120} />}
      {html === null && (
        <Typography color='secondary'>{t('noText')}</Typography>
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
