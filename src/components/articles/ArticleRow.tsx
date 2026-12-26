import Bookmark from '@mui/icons-material/Bookmark'
import { Box, ButtonBase, ListItem, Typography } from '@mui/material'
import { memo } from 'react'
import ArticleBody from '@/components/articles/ArticleBody'
import ArticleImage from '@/components/articles/ArticleImage'
import { useScrollToOpen } from '@/hooks/articles/useScrollToOpen'
import type { ArticleRowProps } from '@/types/components'
import { formatAge } from '@/utils/dates'

const ArticleRow = ({
  article,
  isOpen,
  html,
  now,
  onToggle,
  onToggleRead,
  onToggleSaved,
}: ArticleRowProps) => {
  const rowRef = useScrollToOpen(isOpen, html !== undefined)
  const { title, feedTitle, imageUrl, sortAt, isRead, isSaved } = article
  return (
    <ListItem
      ref={rowRef}
      component='article'
      divider
      disablePadding
      sx={{
        display: 'block',
        backgroundColor: isOpen ? 'background.paper' : undefined,
      }}
    >
      <ButtonBase
        onClick={() => onToggle(article)}
        aria-expanded={isOpen}
        sx={{
          width: '100%',
          display: 'flex',
          gap: 1.5,
          px: 2,
          py: 1.5,
          textAlign: 'left',
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component='h2'
            color={isRead && !isOpen ? 'secondary' : 'textPrimary'}
            sx={{
              fontWeight: isRead && !isOpen ? 400 : 600,
              lineHeight: 1.35,
              overflowWrap: 'anywhere',
            }}
          >
            {title}
          </Typography>
          <Typography
            variant='body2'
            color='secondary'
            sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.25 }}
          >
            {isSaved && (
              <Bookmark
                titleAccess='Saved'
                color='primary'
                sx={{ fontSize: 16 }}
              />
            )}
            <span>
              {feedTitle} · {formatAge(sortAt, now)}
            </span>
          </Typography>
        </Box>
        {imageUrl && !isOpen && <ArticleImage src={imageUrl} />}
      </ButtonBase>
      {isOpen && (
        <ArticleBody
          article={article}
          html={html}
          onToggleRead={onToggleRead}
          onToggleSaved={onToggleSaved}
        />
      )}
    </ListItem>
  )
}

export default memo(ArticleRow)
